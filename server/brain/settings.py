import os
from pathlib import Path
from dotenv import load_dotenv
from datetime import timedelta
# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env from server directory or project root
load_dotenv(BASE_DIR / '.env')
load_dotenv(BASE_DIR.parent / '.env')

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.getenv("SECRET_KEY")

# SECURITY WARNING: don't run with debug turned on in production!
# FIXED: Now reads from .env, but ensure DEBUG=False in production .env
DEBUG = os.getenv("DEBUG", "False") == "True"

# FIXED: Added wildcard for Render deployment and Docker internal communication
# In production, Render will set this automatically via environment variable
ALLOWED_HOSTS = [
    'localhost', 
    '127.0.0.1',
    'server',  # Docker internal communication
    '.onrender.com',  # Allow any Render domain
    os.getenv('ALLOWED_HOSTS', ''),  # Allow custom domain from .env
]

# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third party apps
    'rest_framework',
    'corsheaders',
    'storages',
    'django_filters',
    'django_extensions',
    'anymail',
    'csp',
    'axes',
    # my apps
    'products',
    'orders',
    'cart',
    'dashboard',
    'contact',
]

EMAIL_BACKEND = "anymail.backends.resend.EmailBackend"
ANYMAIL = {
    "RESEND_API_KEY": os.getenv("RESEND_API_KEY"),
}

DEFAULT_FROM_EMAIL = "onboarding@resend.dev"

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'csp.middleware.CSPMiddleware',
    'django.middleware.gzip.GZipMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    # AxesMiddleware must come after AuthenticationMiddleware.
    'axes.middleware.AxesMiddleware',
]
GZIP_COMPRESSION_LEVEL = 6

# FIXED: Security Headers - Now production-ready
# These will be enabled when DEBUG=False
if not DEBUG:
    SECURE_SSL_REDIRECT = True  # Force HTTPS in production
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 31536000  # 1 year
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
else:
    SECURE_SSL_REDIRECT = False
    CSRF_COOKIE_SECURE = False
    SESSION_COOKIE_SECURE = False

# These are safe for both dev and production
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True

# The storefront (Vercel) and this API (Render) are different sites, so every
# cart request is cross-site. A 'Lax' session cookie is NOT sent on cross-site
# XHR, which meant the guest cart was recreated empty on every call and
# updating or deleting a cart item answered 404. 'None' requires Secure, which
# is set above whenever DEBUG is off.
#
# The session cookie only identifies a guest cart; the API authenticates staff
# with JWT bearer tokens (brain.authentication.CustomJWTAuthentication), never
# with the session. The Django admin does use session auth, and it stays
# protected because CSRF_COOKIE_SAMESITE remains 'Lax' -- a cross-site POST
# cannot present a CSRF token. The residual risk is a cross-site page adding an
# item to a visitor's cart, which moves no money (orders are placed from the
# checkout form and priced server-side).
# In the section where you set SECURE_SSL_REDIRECT, add:
if not DEBUG:
    SECURE_SSL_REDIRECT = True
    CSRF_COOKIE_SECURE = True
    SESSION_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True
    SESSION_COOKIE_SAMESITE = 'None'  # ✅ Move this here
else:
    SECURE_SSL_REDIRECT = False
    CSRF_COOKIE_SECURE = False
    SESSION_COOKIE_SECURE = False
    SESSION_COOKIE_SAMESITE = 'Lax'  # ✅ Move this here

# Needed for the Django admin behind Render's TLS proxy.
CSRF_TRUSTED_ORIGINS = [
    origin for origin in (
        os.getenv('BACKEND_URL', '').rstrip('/'),
        os.getenv('FRONTEND_URL', '').rstrip('/'),
    ) if origin.startswith('https://')
]

# Content Security Policy (django-csp 4.x). Applies to responses the Django
# backend serves (notably the admin); the Next.js storefront sets its own headers.
CONTENT_SECURITY_POLICY = {
    "DIRECTIVES": {
        "default-src": ["'self'"],
        "script-src": ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.jsdelivr.net"],
        "style-src": ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
        "img-src": ["'self'", "data:", "https://*.r2.dev", "https://imagedelivery.net"],
        "font-src": ["'self'", "https://cdn.jsdelivr.net"],
        "connect-src": ["'self'"],
        "frame-src": ["'none'"],
        "object-src": ["'none'"],
        "base-uri": ["'self'"],
        "form-action": ["'self'"],
    },
}

ROOT_URLCONF = 'brain.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'brain.wsgi.application'

# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT'),
        'OPTIONS': {
            'sslmode': 'require',  # Neon requires SSL
        }
    }
}

# Cloudflare R2 Storage Configuration
AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_STORAGE_BUCKET_NAME = os.getenv("AWS_STORAGE_BUCKET_NAME")
AWS_S3_ENDPOINT_URL = os.getenv("AWS_S3_ENDPOINT_URL")
AWS_S3_REGION_NAME = os.getenv("AWS_S3_REGION_NAME", "auto")
AWS_S3_CUSTOM_DOMAIN = os.getenv("AWS_S3_CUSTOM_DOMAIN")

AWS_DEFAULT_ACL = 'public-read'
AWS_QUERYSTRING_AUTH = False

AWS_S3_OBJECT_PARAMETERS = {
    'CacheControl': 'max-age=86400',
}

STORAGES = {
    "default": {
        "BACKEND": "storages.backends.s3boto3.S3Boto3Storage",
    },
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}

MEDIA_URL = f'https://{AWS_S3_CUSTOM_DOMAIN}/'

# ==========================================================
# EMAIL CONFIGURATION - FIXED FOR PRODUCTION
# ==========================================================

# Use Resend (recommended - more reliable)
EMAIL_BACKEND = "anymail.backends.resend.EmailBackend"
ANYMAIL = {
    "RESEND_API_KEY": os.getenv("RESEND_API_KEY"),
}

DEFAULT_FROM_EMAIL = os.getenv("DEFAULT_FROM_EMAIL", "onboarding@resend.dev")

BREVO_API_KEY = os.getenv('BREVO_API_KEY')

# Where contact-form messages are sent (and the verified Brevo sender).
CONTACT_EMAIL = os.getenv('CONTACT_EMAIL', 'siradjboulemaiz@gmail.com')

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# Authentication backends. AxesStandaloneBackend must come first so it can
# block brute-force attempts before credentials are checked.
AUTHENTICATION_BACKENDS = [
    'axes.backends.AxesStandaloneBackend',
    'django.contrib.auth.backends.ModelBackend',
]

# django-axes: lock out repeated failed logins (Django admin + API token) as
# defense-in-depth on top of DRF's per-IP login throttle. Uses the database
# handler, so it needs no Redis.
AXES_FAILURE_LIMIT = 5
AXES_COOLOFF_TIME = timedelta(minutes=30)
AXES_RESET_ON_SUCCESS = True
AXES_LOCKOUT_PARAMETERS = ['ip_address']
# Behind Render's proxy the real client IP is in X-Forwarded-For.
AXES_IPWARE_META_PRECEDENCE_ORDER = ('HTTP_X_FORWARDED_FOR', 'REMOTE_ADDR')

# Redis Configuration
# Redis Configuration - Make it optional
REDIS_HOST = os.getenv('REDIS_HOST', None)
REDIS_PORT = os.getenv('REDIS_PORT', '6379')

# Only use Redis if REDIS_HOST is set (not on Render free tier)
if REDIS_HOST:
    CACHES = {
        'default': {
            'BACKEND': 'django_redis.cache.RedisCache',
            'LOCATION': f'redis://{REDIS_HOST}:{REDIS_PORT}/1',
            'OPTIONS': {
                'CLIENT_CLASS': 'django_redis.client.DefaultClient',
                'CONNECTION_POOL_CLASS': 'redis.BlockingConnectionPool',
                'CONNECTION_POOL_CLASS_KWARGS': {
                    'max_connections': 50,
                    'timeout': 20,
                },
                # Never let a cache outage take the site down: throttling hits
                # the cache on every request, so a Redis blip would otherwise
                # turn into a 500 for all traffic.
                'IGNORE_EXCEPTIONS': True,
            },
            'KEY_PREFIX': 'brother_clothing',
            'TIMEOUT': 300,
            'VERSION': 1,
        }
    }
else:
    # Use local memory cache (works without Redis)
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
            'LOCATION': 'unique-snowflake',
        }
    }

# Log ignored cache errors instead of failing the request (see IGNORE_EXCEPTIONS).
DJANGO_REDIS_LOG_IGNORED_EXCEPTIONS = True


# JWT Blacklist
JWT_BLACKLIST = {}
JWT_BLACKLIST_TIMEOUT = timedelta(days=7)

# REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'brain.authentication.CustomJWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.AllowAny',
    ),
    'DEFAULT_RENDERER_CLASSES': (
        'rest_framework.renderers.JSONRenderer',
    ),
    'DEFAULT_PARSER_CLASSES': (
        'rest_framework.parsers.JSONParser',
    ),
    # Rate limiting. Anon/user are generous global backstops; sensitive
    # endpoints tighten this further via `throttle_scope` on the view.
    # NOTE: without Redis the cache is per-process (LocMemCache), so with
    # multiple gunicorn workers the effective limit is roughly rate x workers.
    'DEFAULT_THROTTLE_CLASSES': (
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle',
        'rest_framework.throttling.ScopedRateThrottle',
    ),
    'DEFAULT_THROTTLE_RATES': {
        'anon': '300/min',
        'user': '600/min',
        'orders': '10/hour',
        'contact': '5/hour',
        'login': '10/min',
    },
}

# JWT Settings
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=15),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUDIENCE': None,
    'ISSUER': None,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'AUTH_HEADER_NAME': 'HTTP_AUTHORIZATION',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    'SLIDING_TOKEN_REFRESH_EXP_CLAIM': 'refresh_exp',
    'SLIDING_TOKEN_LIFETIME': timedelta(minutes=5),
    'SLIDING_TOKEN_REFRESH_LIFETIME': timedelta(days=1),
}

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files
STATIC_URL = 'static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# FIXED: CORS settings - Added your production frontend URL
# Also reads from environment variable for Render deployment
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    os.getenv('FRONTEND_URL', '').rstrip('/'),  # Your Vercel frontend URL in production
]
# Remove any empty strings from the list
CORS_ALLOWED_ORIGINS = [origin for origin in CORS_ALLOWED_ORIGINS if origin]

# Allow dynamic localhost and 127.0.0.1 ports (needed for minikube service dynamic ports)
# Also allow ALL Vercel preview and production deployments automatically
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^http://localhost(:\d+)?$",
    r"^http://127\.0\.0\.1(:\d+)?$",
    r"^https://[\w-]+\.vercel\.app$",  # Allow any *.vercel.app domain (preview + production)
]

CORS_ALLOW_CREDENTIALS = True