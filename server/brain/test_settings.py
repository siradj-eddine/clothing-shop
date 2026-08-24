"""Settings for running the test suite without touching production services.

`brain.settings` points DATABASES at the live Neon Postgres instance, so a bare
`manage.py test` would create (and drop) a database on the production server and
take minutes per run. Use this module instead:

    python manage.py test --settings=brain.test_settings

It swaps in in-memory SQLite, a local cache, a dummy mailer and in-memory file
storage, so tests never reach Postgres, Redis, Resend/Brevo or Cloudflare R2.
"""
from .settings import *  # noqa: F401,F403

# In-memory SQLite: fast, disposable, and cannot reach the production server.
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': ':memory:',
    }
}

CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'test-cache',
    }
}

# Never send real mail or upload real files from a test.
EMAIL_BACKEND = 'django.core.mail.backends.locmem.EmailBackend'
STORAGES = {
    'default': {'BACKEND': 'django.core.files.storage.InMemoryStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
}

# Test-only: the default PBKDF2 hasher costs ~0.5s per login attempt, which the
# brute-force/lockout tests pay several times over.
PASSWORD_HASHERS = ['django.contrib.auth.hashers.MD5PasswordHasher']

SECRET_KEY = SECRET_KEY or 'test-only-insecure-secret-key'  # noqa: F405
DEBUG = False
SECURE_SSL_REDIRECT = False
