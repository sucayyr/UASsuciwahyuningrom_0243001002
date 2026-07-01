import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { tmdb } from './tmdb.js';

const prisma = new PrismaClient();
const app = express();
const port = Number(process.env.PORT) || 3001;
const SALT_ROUNDS = 10;

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Standard success envelope. */
const ok = (res, message, data = null, status = 200) =>
  res.status(status).json({ success: true, message, data });

/** Standard error envelope. */
const fail = (res, message, status = 400, errors = null) =>
  res.status(status).json({ success: false, message, errors });

/** Wrap an async route so thrown errors reach the central handler. */
const handler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Field-level validators shared by the routes. Return message or null. */
const validators = {
  username: (v) => {
    if (!v) return 'Username wajib diisi.';
    if (v.length < 3) return 'Username minimal 3 karakter.';
    if (/\d/.test(v)) return 'Username tidak boleh mengandung angka.';
    return null;
  },
  email: (v) => {
    if (!v) return 'Email wajib diisi.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Format email tidak valid.';
    return null;
  },
  password: (v) => {
    if (!v) return 'Password wajib diisi.';
    if (v.length < 8) return 'Password minimal 8 karakter.';
    if (!/[A-Z]/.test(v)) return 'Password harus mengandung huruf kapital.';
    if (!/\d/.test(v)) return 'Password harus mengandung angka.';
    return null;
  },
};

/** Run a map of {field: validatorFn} against a body; return errors object or null. */
const validate = (body, fields) => {
  const errors = {};
  for (const [field, rule] of Object.entries(fields)) {
    const message = rule(body[field]);
    if (message) errors[field] = message;
  }
  return Object.keys(errors).length ? errors : null;
};

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.get('/api/health', (_req, res) => ok(res, 'Backend is running'));

app.post(
  '/api/auth/register',
  handler(async (req, res) => {
    const { username, email, password, confirmPassword } = req.body;

    const errors = validate(req.body, {
      username: validators.username,
      email: validators.email,
      password: validators.password,
    });
    if (!confirmPassword) {
      (errors ?? {}).confirmPassword = 'Konfirmasi password wajib diisi.';
    } else if (password !== confirmPassword) {
      (errors ?? {}).confirmPassword = 'Konfirmasi password tidak cocok.';
    }
    if (errors && Object.keys(errors).length) {
      return fail(res, 'Data registrasi tidak valid.', 422, errors);
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: { username, email, password: hashed },
      select: { id: true, username: true, email: true, createdAt: true },
    });

    return ok(res, 'Registrasi berhasil.', { user }, 201);
  }),
);

app.post(
  '/api/auth/login',
  handler(async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return fail(res, 'Username dan password wajib diisi.', 422);
    }

    const user = await prisma.user.findUnique({ where: { username } });
    const isValid = Boolean(user) && (await bcrypt.compare(password, user.password));

    await prisma.loginRecord.create({
      data: { username, password: '', success: isValid, userId: user?.id },
    });

    if (!isValid) return fail(res, 'Username atau password salah.', 401);

    return ok(res, 'Login berhasil.', {
      user: { id: user.id, username: user.username, email: user.email },
    });
  }),
);

app.post(
  '/api/auth/forgot-password',
  handler(async (req, res) => {
    const { email } = req.body;
    const emailError = validators.email(email);
    if (emailError) return fail(res, 'Data tidak valid.', 422, { email: emailError });

    const user = await prisma.user.findUnique({ where: { email } });
    await prisma.forgotPasswordRecord.create({ data: { email, userId: user?.id } });

    // Do not reveal whether the email exists.
    return ok(res, 'Jika email terdaftar, tautan reset password telah dikirim.');
  }),
);

app.post(
  '/api/auth/reset-password',
  handler(async (req, res) => {
    const { email, newPassword, confirmPassword } = req.body;

    const errors = validate({ email, password: newPassword }, {
      email: validators.email,
      password: validators.password,
    });
    const normalized = errors ? { ...errors, newPassword: errors.password } : {};
    delete normalized.password;
    if (!confirmPassword) {
      normalized.confirmPassword = 'Konfirmasi password wajib diisi.';
    } else if (newPassword !== confirmPassword) {
      normalized.confirmPassword = 'Konfirmasi password tidak cocok.';
    }
    if (Object.keys(normalized).length) {
      return fail(res, 'Data reset password tidak valid.', 422, normalized);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const hashed = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await prisma.resetPasswordRecord.create({
      data: { email, newPassword: '', userId: user?.id },
    });

    if (!user) return fail(res, 'User dengan email tersebut tidak ditemukan.', 404);

    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });
    return ok(res, 'Password berhasil direset.');
  }),
);

// ---------------------------------------------------------------------------
// Movie proxy routes (TMDB)
// ---------------------------------------------------------------------------

const listRoute = (segment, tmdbPath) =>
  app.get(`/api/movies/${segment}`, handler(async (req, res) => {
    const data = await tmdb(tmdbPath, { page: req.query.page || 1 });
    return ok(res, 'OK', data);
  }));

listRoute('popular', '/movie/popular');
listRoute('top-rated', '/movie/top_rated');
listRoute('now-playing', '/movie/now_playing');

app.get('/api/movies/search', handler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) return fail(res, 'Query pencarian wajib diisi.', 422);
  const data = await tmdb('/search/movie', { query: q, page: req.query.page || 1 });
  return ok(res, 'OK', data);
}));

app.get('/api/movies/genres', handler(async (_req, res) => {
  const data = await tmdb('/genre/movie/list');
  return ok(res, 'OK', data);
}));

app.get('/api/movies/discover', handler(async (req, res) => {
  const { genre, sort, year, page } = req.query;
  const data = await tmdb('/discover/movie', {
    with_genres: genre,
    sort_by: sort || 'popularity.desc',
    primary_release_year: year,
    page: page || 1,
  });
  return ok(res, 'OK', data);
}));

app.get('/api/movies/:id', handler(async (req, res) => {
  const data = await tmdb(`/movie/${req.params.id}`, { append_to_response: 'credits,videos' });
  return ok(res, 'OK', data);
}));

// ---------------------------------------------------------------------------
// Favorites
// ---------------------------------------------------------------------------

app.get('/api/favorites', handler(async (req, res) => {
  const userId = Number(req.query.userId);
  if (!userId) return fail(res, 'userId wajib diisi.', 422);
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return ok(res, 'OK', { favorites });
}));

app.post('/api/favorites', handler(async (req, res) => {
  const { userId, movieId, title, posterPath } = req.body;
  if (!userId || !movieId || !title) {
    return fail(res, 'userId, movieId, dan title wajib diisi.', 422);
  }
  const favorite = await prisma.favorite.upsert({
    where: { userId_movieId: { userId: Number(userId), movieId: Number(movieId) } },
    update: {},
    create: {
      userId: Number(userId), movieId: Number(movieId), title,
      posterPath: posterPath ?? null,
    },
  });
  return ok(res, 'Ditambahkan ke favorit.', { favorite }, 201);
}));

app.delete('/api/favorites/:movieId', handler(async (req, res) => {
  const userId = Number(req.query.userId);
  const movieId = Number(req.params.movieId);
  if (!userId || !movieId) return fail(res, 'userId dan movieId wajib diisi.', 422);
  await prisma.favorite.deleteMany({ where: { userId, movieId } });
  return ok(res, 'Dihapus dari favorit.');
}));

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

app.get('/api/reviews', handler(async (req, res) => {
  const movieId = req.query.movieId ? Number(req.query.movieId) : null;
  const userId = req.query.userId ? Number(req.query.userId) : null;
  if (!movieId && !userId) return fail(res, 'movieId atau userId wajib diisi.', 422);
  const where = {};
  if (movieId) where.movieId = movieId;
  if (userId) where.userId = userId;
  const reviews = await prisma.review.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    include: { user: { select: { id: true, username: true } } },
  });
  return ok(res, 'OK', { reviews });
}));

app.post('/api/reviews', handler(async (req, res) => {
  const { userId, movieId, rating, comment, title, posterPath } = req.body;
  const r = Number(rating);
  if (!userId || !movieId || !title) {
    return fail(res, 'userId, movieId, dan title wajib diisi.', 422);
  }
  if (!Number.isInteger(r) || r < 1 || r > 5) {
    return fail(res, 'Rating harus angka 1 sampai 5.', 422);
  }
  const review = await prisma.review.upsert({
    where: { userId_movieId: { userId: Number(userId), movieId: Number(movieId) } },
    update: { rating: r, comment: comment ?? null },
    create: {
      userId: Number(userId), movieId: Number(movieId), rating: r,
      comment: comment ?? null, title, posterPath: posterPath ?? null,
    },
  });
  return ok(res, 'Ulasan disimpan.', { review }, 201);
}));

app.delete('/api/reviews/:movieId', handler(async (req, res) => {
  const userId = Number(req.query.userId);
  const movieId = Number(req.params.movieId);
  if (!userId || !movieId) return fail(res, 'userId dan movieId wajib diisi.', 422);
  await prisma.review.deleteMany({ where: { userId, movieId } });
  return ok(res, 'Ulasan dihapus.');
}));

// ---------------------------------------------------------------------------
// Central error handler
// ---------------------------------------------------------------------------

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.code === 'P2002') {
    return fail(res, 'Username atau email sudah terpakai.', 409);
  }
  if (err?.tmdb) {
    return fail(res, err.message || 'Gagal mengambil data film.', err.status || 502);
  }
  console.error('Unhandled error:', err);
  return fail(res, 'Terjadi kesalahan pada server.', 500);
});

const server = app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});

const shutdown = async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
