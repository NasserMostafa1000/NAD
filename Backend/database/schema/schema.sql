-- =====================================================================
-- NAD backend — database schema (MySQL 8.0+, InnoDB, utf8mb4)
-- Version 1.0 · 2026-11-22
--
-- Source of truth for Laravel migrations. One migration per table,
-- in the order below. All DATETIME values are UTC.
--
-- Not included here (created by their own migrations):
--   Laravel: cache, cache_locks, jobs, job_batches, failed_jobs,
--            sessions, password_reset_tokens
--   spatie/laravel-permission: roles, permissions, model_has_roles,
--            model_has_permissions, role_has_permissions
--   spatie/laravel-activitylog: activity_log
--   spatie/laravel-mobile-pass (if used): mobile_passes and its tables
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
-- 1. Platform users (NAD admins and venue owners/managers)
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id                                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name                               VARCHAR(120)    NOT NULL,
  email                              VARCHAR(190)    NOT NULL,
  email_verified_at                  DATETIME        NULL,
  password                           VARCHAR(255)    NOT NULL,
  phone                              VARCHAR(32)     NULL,
  locale                             ENUM('en','ar') NOT NULL DEFAULT 'en',
  is_platform_admin                  TINYINT(1)      NOT NULL DEFAULT 0,
  app_authentication_secret          TEXT            NULL COMMENT 'Filament TOTP secret (encrypted)',
  app_authentication_recovery_codes  TEXT            NULL COMMENT 'Filament recovery codes (encrypted)',
  last_login_at                      DATETIME        NULL,
  remember_token                     VARCHAR(100)    NULL,
  created_at                         DATETIME        NULL,
  updated_at                         DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY users_email_unique (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. Plans (Basic, Branded)
-- ---------------------------------------------------------------------
CREATE TABLE plans (
  id                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code                   VARCHAR(32)     NOT NULL COMMENT 'basic | branded',
  name_en                VARCHAR(80)     NOT NULL,
  name_ar                VARCHAR(80)     NOT NULL,
  price_per_branch_year  DECIMAL(10,2)   NOT NULL,
  currency               CHAR(3)         NOT NULL DEFAULT 'AED',
  custom_branding        TINYINT(1)      NOT NULL DEFAULT 0 COMMENT 'café logo, name, colour on customer screens',
  branded_wallet         TINYINT(1)      NOT NULL DEFAULT 0 COMMENT 'venue-branded Wallet card instead of shared NAD card',
  custom_welcome         TINYINT(1)      NOT NULL DEFAULT 0,
  can_hide_powered_by    TINYINT(1)      NOT NULL DEFAULT 0,
  history_months         SMALLINT UNSIGNED NOT NULL DEFAULT 6,
  trial_days             SMALLINT UNSIGNED NOT NULL DEFAULT 14,
  is_active              TINYINT(1)      NOT NULL DEFAULT 1,
  sort                   SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at             DATETIME        NULL,
  updated_at             DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY plans_code_unique (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. Venues (the café / restaurant business = Filament owner tenant)
-- ---------------------------------------------------------------------
CREATE TABLE venues (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id        CHAR(26)        NOT NULL COMMENT 'ULID used in URLs and APIs',
  slug             VARCHAR(80)     NOT NULL,
  name_en          VARCHAR(120)    NOT NULL,
  name_ar          VARCHAR(120)    NULL,
  logo_path        VARCHAR(255)    NULL,
  brand_color      CHAR(7)         NULL COMMENT '#RRGGBB, dark enough for white text',
  timezone         VARCHAR(64)     NOT NULL DEFAULT 'Asia/Dubai',
  status           ENUM('trial','active','suspended','closed') NOT NULL DEFAULT 'trial',
  show_powered_by  TINYINT(1)      NOT NULL DEFAULT 1,
  created_at       DATETIME        NULL,
  updated_at       DATETIME        NULL,
  deleted_at       DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY venues_public_id_unique (public_id),
  UNIQUE KEY venues_slug_unique (slug),
  KEY venues_status_index (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE venue_user (
  venue_id    BIGINT UNSIGNED NOT NULL,
  user_id     BIGINT UNSIGNED NOT NULL,
  role        ENUM('owner','manager') NOT NULL DEFAULT 'owner',
  created_at  DATETIME NULL,
  updated_at  DATETIME NULL,
  PRIMARY KEY (venue_id, user_id),
  KEY venue_user_user_id_index (user_id),
  CONSTRAINT venue_user_venue_fk FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE CASCADE,
  CONSTRAINT venue_user_user_fk  FOREIGN KEY (user_id)  REFERENCES users (id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE venue_settings (
  venue_id                     BIGINT UNSIGNED NOT NULL,
  qr_ttl_minutes               SMALLINT UNSIGNED NOT NULL DEFAULT 240 COMMENT '120 | 240 | 720',
  number_reset_daily           TINYINT(1)      NOT NULL DEFAULT 1,
  number_reset_time            TIME            NOT NULL DEFAULT '04:00:00' COMMENT 'business day starts here, venue time zone',
  call_again_reminder_seconds  SMALLINT UNSIGNED NOT NULL DEFAULT 120,
  auto_complete_minutes        SMALLINT UNSIGNED NULL     DEFAULT 15 COMMENT 'NULL = off',
  ready_sound                  VARCHAR(32)     NOT NULL DEFAULT 'chime',
  customer_locale_mode         ENUM('auto','ar','en') NOT NULL DEFAULT 'auto',
  offer_wallet                 TINYINT(1)      NOT NULL DEFAULT 1,
  welcome_message_en           VARCHAR(60)     NULL COMMENT 'Branded only; NULL = NAD default',
  welcome_message_ar           VARCHAR(60)     NULL,
  wallet_show_visits           TINYINT(1)      NOT NULL DEFAULT 1,
  wallet_show_last_visit       TINYINT(1)      NOT NULL DEFAULT 1,
  wallet_show_member_since     TINYINT(1)      NOT NULL DEFAULT 0,
  notify_tablet_offline        TINYINT(1)      NOT NULL DEFAULT 1,
  notify_daily_summary         TINYINT(1)      NOT NULL DEFAULT 1,
  notify_wait_above_minutes    SMALLINT UNSIGNED NULL     DEFAULT NULL,
  created_at                   DATETIME NULL,
  updated_at                   DATETIME NULL,
  PRIMARY KEY (venue_id),
  CONSTRAINT venue_settings_venue_fk FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. Billing
-- ---------------------------------------------------------------------
CREATE TABLE subscriptions (
  id                       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  venue_id                 BIGINT UNSIGNED NOT NULL,
  plan_id                  BIGINT UNSIGNED NOT NULL,
  pending_plan_id          BIGINT UNSIGNED NULL COMMENT 'plan change applied at renewal',
  status                   ENUM('trial','active','past_due','expired','cancelled') NOT NULL DEFAULT 'trial',
  branches_allowed         SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  starts_on                DATE            NOT NULL,
  ends_on                  DATE            NOT NULL,
  auto_renew               TINYINT(1)      NOT NULL DEFAULT 1,
  payment_method           ENUM('card','bank_transfer','manual') NULL,
  gateway                  VARCHAR(32)     NULL COMMENT 'tap | paytabs | stripe',
  gateway_customer_id      VARCHAR(128)    NULL,
  gateway_subscription_id  VARCHAR(128)    NULL,
  cancelled_at             DATETIME        NULL,
  created_at               DATETIME        NULL,
  updated_at               DATETIME        NULL,
  PRIMARY KEY (id),
  KEY subscriptions_venue_status_index (venue_id, status),
  KEY subscriptions_ends_on_index (ends_on),
  CONSTRAINT subscriptions_venue_fk   FOREIGN KEY (venue_id)        REFERENCES venues (id) ON DELETE CASCADE,
  CONSTRAINT subscriptions_plan_fk    FOREIGN KEY (plan_id)         REFERENCES plans (id),
  CONSTRAINT subscriptions_pending_fk FOREIGN KEY (pending_plan_id) REFERENCES plans (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE invoices (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  venue_id            BIGINT UNSIGNED NOT NULL,
  subscription_id     BIGINT UNSIGNED NULL,
  number              VARCHAR(32)     NOT NULL COMMENT 'INV-000123',
  period_start        DATE            NOT NULL,
  period_end          DATE            NOT NULL,
  branches            SMALLINT UNSIGNED NOT NULL,
  subtotal            DECIMAL(10,2)   NOT NULL,
  vat                 DECIMAL(10,2)   NOT NULL DEFAULT 0.00 COMMENT 'UAE VAT 5% if registered',
  total               DECIMAL(10,2)   NOT NULL,
  currency            CHAR(3)         NOT NULL DEFAULT 'AED',
  status              ENUM('draft','open','paid','void') NOT NULL DEFAULT 'open',
  issued_at           DATETIME        NULL,
  due_at              DATETIME        NULL,
  paid_at             DATETIME        NULL,
  payment_reference   VARCHAR(128)    NULL COMMENT 'bank transfer reference',
  gateway_payment_id  VARCHAR(128)    NULL,
  pdf_path            VARCHAR(255)    NULL,
  created_at          DATETIME        NULL,
  updated_at          DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY invoices_number_unique (number),
  KEY invoices_venue_status_index (venue_id, status),
  CONSTRAINT invoices_venue_fk        FOREIGN KEY (venue_id)        REFERENCES venues (id) ON DELETE CASCADE,
  CONSTRAINT invoices_subscription_fk FOREIGN KEY (subscription_id) REFERENCES subscriptions (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. Branches, staff, tablets
-- ---------------------------------------------------------------------
CREATE TABLE branches (
  id                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id              CHAR(26)        NOT NULL,
  venue_id               BIGINT UNSIGNED NOT NULL,
  name_en                VARCHAR(120)    NOT NULL,
  name_ar                VARCHAR(120)    NULL,
  address                VARCHAR(255)    NULL,
  city                   VARCHAR(80)     NULL,
  latitude               DECIMAL(10,7)   NULL COMMENT 'Wallet welcome pin; NULL = left off cards',
  longitude              DECIMAL(10,7)   NULL,
  welcome_radius_m       SMALLINT UNSIGNED NOT NULL DEFAULT 100,
  timezone               VARCHAR(64)     NULL COMMENT 'NULL = venue time zone',
  opening_hours          JSON            NULL COMMENT '{"mon":[["07:00","23:00"]],...}',
  next_order_number      INT UNSIGNED    NOT NULL DEFAULT 1 COMMENT 'counter for Next',
  current_business_date  DATE            NULL COMMENT 'last business day the counter was reset for',
  status                 ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at             DATETIME        NULL,
  updated_at             DATETIME        NULL,
  deleted_at             DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY branches_public_id_unique (public_id),
  KEY branches_venue_id_index (venue_id),
  CONSTRAINT branches_venue_fk FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE staff (
  id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  venue_id             BIGINT UNSIGNED NOT NULL,
  name                 VARCHAR(80)     NOT NULL,
  role                 ENUM('barista','shift_manager') NOT NULL DEFAULT 'barista',
  pin_hash             VARCHAR(255)    NOT NULL COMMENT 'bcrypt/argon2 of the 4-digit PIN',
  all_branches         TINYINT(1)      NOT NULL DEFAULT 0,
  is_active            TINYINT(1)      NOT NULL DEFAULT 1,
  failed_pin_attempts  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until         DATETIME        NULL,
  last_active_at       DATETIME        NULL,
  created_at           DATETIME        NULL,
  updated_at           DATETIME        NULL,
  deleted_at           DATETIME        NULL,
  PRIMARY KEY (id),
  KEY staff_venue_id_index (venue_id),
  CONSTRAINT staff_venue_fk FOREIGN KEY (venue_id) REFERENCES venues (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE branch_staff (
  branch_id  BIGINT UNSIGNED NOT NULL,
  staff_id   BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (branch_id, staff_id),
  KEY branch_staff_staff_id_index (staff_id),
  CONSTRAINT branch_staff_branch_fk FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE CASCADE,
  CONSTRAINT branch_staff_staff_fk  FOREIGN KEY (staff_id)  REFERENCES staff (id)    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE devices (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id          CHAR(26)        NOT NULL,
  venue_id           BIGINT UNSIGNED NOT NULL,
  branch_id          BIGINT UNSIGNED NOT NULL,
  name               VARCHAR(80)     NOT NULL COMMENT 'Counter tablet',
  code               VARCHAR(16)     NOT NULL COMMENT 'Human ID shown in panels, e.g. T-0042',
  platform           ENUM('android','ipados') NOT NULL,
  model              VARCHAR(80)     NULL,
  app_version        VARCHAR(20)     NULL,
  fcm_token          VARCHAR(255)    NULL,
  status             ENUM('online','offline') NOT NULL DEFAULT 'offline',
  last_seen_at       DATETIME        NULL,
  paired_at          DATETIME        NOT NULL,
  paired_by_user_id  BIGINT UNSIGNED NULL,
  unpaired_at        DATETIME        NULL,
  created_at         DATETIME        NULL,
  updated_at         DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY devices_public_id_unique (public_id),
  UNIQUE KEY devices_code_unique (code),
  KEY devices_branch_status_index (branch_id, status),
  KEY devices_venue_id_index (venue_id),
  CONSTRAINT devices_venue_fk     FOREIGN KEY (venue_id)          REFERENCES venues (id)   ON DELETE CASCADE,
  CONSTRAINT devices_branch_fk    FOREIGN KEY (branch_id)         REFERENCES branches (id) ON DELETE CASCADE,
  CONSTRAINT devices_paired_by_fk FOREIGN KEY (paired_by_user_id) REFERENCES users (id)    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE device_pairing_codes (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  branch_id           BIGINT UNSIGNED NOT NULL,
  code_hash           CHAR(64)        NOT NULL COMMENT 'sha256 of the 6-character code',
  created_by_user_id  BIGINT UNSIGNED NULL,
  expires_at          DATETIME        NOT NULL COMMENT 'created + 10 minutes',
  used_at             DATETIME        NULL,
  device_id           BIGINT UNSIGNED NULL,
  created_at          DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY device_pairing_codes_code_hash_unique (code_hash),
  KEY device_pairing_codes_branch_id_index (branch_id),
  CONSTRAINT dpc_branch_fk FOREIGN KEY (branch_id)          REFERENCES branches (id) ON DELETE CASCADE,
  CONSTRAINT dpc_user_fk   FOREIGN KEY (created_by_user_id) REFERENCES users (id)    ON DELETE SET NULL,
  CONSTRAINT dpc_device_fk FOREIGN KEY (device_id)          REFERENCES devices (id)  ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE shifts (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  device_id   BIGINT UNSIGNED NOT NULL,
  staff_id    BIGINT UNSIGNED NOT NULL,
  branch_id   BIGINT UNSIGNED NOT NULL,
  started_at  DATETIME        NOT NULL,
  ended_at    DATETIME        NULL,
  PRIMARY KEY (id),
  KEY shifts_device_open_index (device_id, ended_at),
  KEY shifts_staff_id_index (staff_id),
  CONSTRAINT shifts_device_fk FOREIGN KEY (device_id) REFERENCES devices (id)  ON DELETE CASCADE,
  CONSTRAINT shifts_staff_fk  FOREIGN KEY (staff_id)  REFERENCES staff (id)    ON DELETE CASCADE,
  CONSTRAINT shifts_branch_fk FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sanctum tokens for paired tablets (tokenable_type = App\Models\Device)
CREATE TABLE personal_access_tokens (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tokenable_type  VARCHAR(255)    NOT NULL,
  tokenable_id    BIGINT UNSIGNED NOT NULL,
  name            TEXT            NOT NULL,
  token           VARCHAR(64)     NOT NULL,
  abilities       TEXT            NULL,
  last_used_at    TIMESTAMP       NULL,
  expires_at      TIMESTAMP       NULL,
  created_at      TIMESTAMP       NULL,
  updated_at      TIMESTAMP       NULL,
  PRIMARY KEY (id),
  UNIQUE KEY personal_access_tokens_token_unique (token),
  KEY personal_access_tokens_tokenable_index (tokenable_type, tokenable_id),
  KEY personal_access_tokens_expires_at_index (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. Customers (anonymous) and orders
-- ---------------------------------------------------------------------
CREATE TABLE customers (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id      CHAR(26)        NOT NULL,
  key_hash       CHAR(64)        NOT NULL COMMENT 'sha256 of the X-Customer-Key kept on the phone',
  platform       ENUM('ios','android','web') NOT NULL,
  locale         ENUM('en','ar') NOT NULL DEFAULT 'en',
  first_seen_at  DATETIME        NOT NULL,
  last_seen_at   DATETIME        NOT NULL,
  created_at     DATETIME        NULL,
  updated_at     DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY customers_public_id_unique (public_id),
  UNIQUE KEY customers_key_hash_unique (key_hash),
  KEY customers_last_seen_at_index (last_seen_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  public_id              CHAR(26)        NOT NULL,
  venue_id               BIGINT UNSIGNED NOT NULL,
  branch_id              BIGINT UNSIGNED NOT NULL,
  business_date          DATE            NOT NULL COMMENT 'branch-local day, rolls at number_reset_time',
  number                 VARCHAR(8)      NOT NULL COMMENT 'receipt number, upper-case, 1-8 chars',
  status                 ENUM('waiting','called','completed','cancelled') NOT NULL DEFAULT 'waiting',
  source                 ENUM('typed','next') NOT NULL,
  call_count             TINYINT UNSIGNED NOT NULL DEFAULT 0,
  created_by_staff_id    BIGINT UNSIGNED NULL,
  device_id              BIGINT UNSIGNED NULL,
  linked_at              DATETIME        NULL COMMENT 'first phone linked',
  first_called_at        DATETIME        NULL,
  last_called_at         DATETIME        NULL,
  completed_at           DATETIME        NULL,
  completed_by_staff_id  BIGINT UNSIGNED NULL,
  auto_completed         TINYINT(1)      NOT NULL DEFAULT 0,
  cancelled_at           DATETIME        NULL,
  cancel_reason          ENUM('wrong_number','customer_left','duplicate','other','day_closed') NULL,
  cancelled_by_staff_id  BIGINT UNSIGNED NULL,
  created_at             DATETIME(3)     NOT NULL,
  updated_at             DATETIME(3)     NULL,
  PRIMARY KEY (id),
  UNIQUE KEY orders_public_id_unique (public_id),
  UNIQUE KEY orders_branch_day_number_unique (branch_id, business_date, number),
  KEY orders_branch_status_index (branch_id, status),
  KEY orders_venue_day_index (venue_id, business_date),
  KEY orders_branch_created_index (branch_id, created_at),
  CONSTRAINT orders_venue_fk     FOREIGN KEY (venue_id)              REFERENCES venues (id)   ON DELETE CASCADE,
  CONSTRAINT orders_branch_fk    FOREIGN KEY (branch_id)             REFERENCES branches (id) ON DELETE CASCADE,
  CONSTRAINT orders_creator_fk   FOREIGN KEY (created_by_staff_id)   REFERENCES staff (id)    ON DELETE SET NULL,
  CONSTRAINT orders_device_fk    FOREIGN KEY (device_id)             REFERENCES devices (id)  ON DELETE SET NULL,
  CONSTRAINT orders_completer_fk FOREIGN KEY (completed_by_staff_id) REFERENCES staff (id)    ON DELETE SET NULL,
  CONSTRAINT orders_canceller_fk FOREIGN KEY (cancelled_by_staff_id) REFERENCES staff (id)    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_tokens (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id          BIGINT UNSIGNED NOT NULL,
  token_hash        CHAR(64)        NOT NULL COMMENT 'sha256 of the 22-char base62 token in the QR',
  expires_at        DATETIME        NOT NULL,
  first_scanned_at  DATETIME        NULL,
  revoked_at        DATETIME        NULL,
  created_at        DATETIME        NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY order_tokens_token_hash_unique (token_hash),
  KEY order_tokens_order_id_index (order_id),
  KEY order_tokens_expires_at_index (expires_at),
  CONSTRAINT order_tokens_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_customer (
  order_id     BIGINT UNSIGNED NOT NULL,
  customer_id  BIGINT UNSIGNED NOT NULL,
  platform     ENUM('ios','android','web') NOT NULL,
  linked_at    DATETIME        NOT NULL,
  PRIMARY KEY (order_id, customer_id),
  KEY order_customer_customer_id_index (customer_id),
  CONSTRAINT order_customer_order_fk    FOREIGN KEY (order_id)    REFERENCES orders (id)    ON DELETE CASCADE,
  CONSTRAINT order_customer_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='max 3 phones per order (enforced in code)';

CREATE TABLE order_events (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id     BIGINT UNSIGNED NOT NULL,
  type         ENUM('created','qr_shown','linked','called','called_again','completed','auto_completed','cancelled','reopened') NOT NULL,
  staff_id     BIGINT UNSIGNED NULL,
  device_id    BIGINT UNSIGNED NULL,
  customer_id  BIGINT UNSIGNED NULL,
  meta         JSON            NULL COMMENT 'e.g. {"reason":"wrong_number"} or {"from":"completed"}',
  occurred_at  DATETIME(3)     NOT NULL COMMENT 'device time for replayed offline actions',
  created_at   DATETIME(3)     NOT NULL,
  PRIMARY KEY (id),
  KEY order_events_order_time_index (order_id, occurred_at),
  KEY order_events_type_time_index (type, occurred_at),
  CONSTRAINT order_events_order_fk    FOREIGN KEY (order_id)    REFERENCES orders (id)    ON DELETE CASCADE,
  CONSTRAINT order_events_staff_fk    FOREIGN KEY (staff_id)    REFERENCES staff (id)     ON DELETE SET NULL,
  CONSTRAINT order_events_device_fk   FOREIGN KEY (device_id)   REFERENCES devices (id)   ON DELETE SET NULL,
  CONSTRAINT order_events_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE push_targets (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id     BIGINT UNSIGNED NOT NULL,
  customer_id  BIGINT UNSIGNED NOT NULL,
  channel      ENUM('apns','live_activity','web_push') NOT NULL,
  token        VARCHAR(255)    NULL COMMENT 'APNs device token or Live Activity push token',
  endpoint     VARCHAR(1024)   NULL COMMENT 'Web Push subscription endpoint',
  p256dh       VARCHAR(255)    NULL,
  auth         VARCHAR(255)    NULL,
  environment  ENUM('sandbox','production') NULL COMMENT 'APNs only',
  revoked_at   DATETIME        NULL COMMENT 'provider said gone (410 / BadDeviceToken)',
  created_at   DATETIME        NULL,
  updated_at   DATETIME        NULL,
  PRIMARY KEY (id),
  KEY push_targets_order_channel_index (order_id, channel),
  KEY push_targets_customer_id_index (customer_id),
  CONSTRAINT push_targets_order_fk    FOREIGN KEY (order_id)    REFERENCES orders (id)    ON DELETE CASCADE,
  CONSTRAINT push_targets_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 7. Visits and Wallet cards
-- ---------------------------------------------------------------------
CREATE TABLE customer_branch_visits (
  customer_id     BIGINT UNSIGNED NOT NULL,
  branch_id       BIGINT UNSIGNED NOT NULL,
  venue_id        BIGINT UNSIGNED NOT NULL,
  visits_count    INT UNSIGNED    NOT NULL DEFAULT 0,
  first_visit_at  DATETIME        NOT NULL,
  last_visit_at   DATETIME        NOT NULL,
  last_order_id   BIGINT UNSIGNED NULL,
  PRIMARY KEY (customer_id, branch_id),
  KEY cbv_customer_last_visit_index (customer_id, last_visit_at),
  KEY cbv_venue_id_index (venue_id),
  CONSTRAINT cbv_customer_fk FOREIGN KEY (customer_id)   REFERENCES customers (id) ON DELETE CASCADE,
  CONSTRAINT cbv_branch_fk   FOREIGN KEY (branch_id)     REFERENCES branches (id)  ON DELETE CASCADE,
  CONSTRAINT cbv_venue_fk    FOREIGN KEY (venue_id)      REFERENCES venues (id)    ON DELETE CASCADE,
  CONSTRAINT cbv_order_fk    FOREIGN KEY (last_order_id) REFERENCES orders (id)    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE wallet_passes (
  id                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id       BIGINT UNSIGNED NOT NULL,
  venue_id          BIGINT UNSIGNED NULL COMMENT 'NULL = shared NAD card (Basic venues)',
  venue_key         BIGINT UNSIGNED AS (COALESCE(venue_id, 0)) STORED,
  platform          ENUM('apple','google') NOT NULL,
  serial            VARCHAR(32)     NOT NULL COMMENT 'shown as QR on the card, e.g. 7Q2K-91XD',
  auth_token_hash   CHAR(64)        NULL COMMENT 'Apple authenticationToken (sha256)',
  google_class_id   VARCHAR(255)    NULL,
  google_object_id  VARCHAR(255)    NULL,
  mobile_pass_id    VARCHAR(36)     NULL COMMENT 'row in spatie/laravel-mobile-pass, if used',
  visits_count      INT UNSIGNED    NOT NULL DEFAULT 0,
  last_visit_at     DATETIME        NULL,
  last_order_number VARCHAR(8)      NULL,
  locations         JSON            NULL COMMENT '[{"branch_id":1,"lat":..,"lng":..,"text":".."}] max 10',
  content_hash      CHAR(64)        NULL COMMENT 'hash of what the card shows; push only on change',
  version           INT UNSIGNED    NOT NULL DEFAULT 1,
  installed_at      DATETIME        NULL,
  removed_at        DATETIME        NULL,
  last_pushed_at    DATETIME        NULL,
  created_at        DATETIME        NULL,
  updated_at        DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY wallet_passes_serial_unique (serial),
  UNIQUE KEY wallet_passes_customer_platform_venue_unique (customer_id, platform, venue_key),
  KEY wallet_passes_venue_id_index (venue_id),
  CONSTRAINT wallet_passes_customer_fk FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
  -- RESTRICT (no CASCADE): MySQL does not allow a cascading FK on the base column
  -- of a stored generated column (venue_key). Delete a venue's passes in code first.
  CONSTRAINT wallet_passes_venue_fk    FOREIGN KEY (venue_id)    REFERENCES venues (id)    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE wallet_device_registrations (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  wallet_pass_id     BIGINT UNSIGNED NOT NULL,
  device_library_id  VARCHAR(128)    NOT NULL COMMENT 'Apple deviceLibraryIdentifier',
  push_token         VARCHAR(255)    NOT NULL,
  created_at         DATETIME        NULL,
  updated_at         DATETIME        NULL,
  PRIMARY KEY (id),
  UNIQUE KEY wdr_device_pass_unique (device_library_id, wallet_pass_id),
  KEY wdr_wallet_pass_id_index (wallet_pass_id),
  CONSTRAINT wdr_pass_fk FOREIGN KEY (wallet_pass_id) REFERENCES wallet_passes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 8. Delivery log, reporting, platform settings
-- ---------------------------------------------------------------------
CREATE TABLE notification_logs (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  venue_id        BIGINT UNSIGNED NULL,
  order_id        BIGINT UNSIGNED NULL,
  push_target_id  BIGINT UNSIGNED NULL,
  wallet_pass_id  BIGINT UNSIGNED NULL,
  device_id       BIGINT UNSIGNED NULL,
  channel         ENUM('apns','live_activity','web_push','fcm','wallet_apple','wallet_google') NOT NULL,
  type            ENUM('ready','call_again','cancelled','completed','test','wallet_update','device_sync') NOT NULL,
  status          ENUM('sent','failed','skipped') NOT NULL,
  attempt         TINYINT UNSIGNED NOT NULL DEFAULT 1,
  http_status     SMALLINT UNSIGNED NULL,
  error           VARCHAR(255)    NULL COMMENT 'provider reason, e.g. BadDeviceToken, 410 Gone',
  latency_ms      INT UNSIGNED    NULL COMMENT 'barista tap -> provider accepted',
  created_at      DATETIME(3)     NOT NULL,
  PRIMARY KEY (id),
  KEY notification_logs_venue_time_index (venue_id, created_at),
  KEY notification_logs_order_id_index (order_id),
  KEY notification_logs_status_time_index (status, created_at),
  KEY notification_logs_channel_time_index (channel, created_at)
  -- no foreign keys on purpose: log rows must survive deletes and never block writes
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE daily_branch_stats (
  branch_id             BIGINT UNSIGNED NOT NULL,
  date                  DATE            NOT NULL COMMENT 'business date',
  venue_id              BIGINT UNSIGNED NOT NULL,
  orders_count          INT UNSIGNED    NOT NULL DEFAULT 0,
  completed_count       INT UNSIGNED    NOT NULL DEFAULT 0,
  cancelled_count       INT UNSIGNED    NOT NULL DEFAULT 0,
  auto_completed_count  INT UNSIGNED    NOT NULL DEFAULT 0,
  called_again_count    INT UNSIGNED    NOT NULL DEFAULT 0,
  linked_count          INT UNSIGNED    NOT NULL DEFAULT 0,
  ios_count             INT UNSIGNED    NOT NULL DEFAULT 0,
  android_count         INT UNSIGNED    NOT NULL DEFAULT 0,
  wallet_cards_added    INT UNSIGNED    NOT NULL DEFAULT 0,
  wait_seconds_sum      BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'sum of (first_called_at - created_at)',
  wait_samples          INT UNSIGNED    NOT NULL DEFAULT 0,
  pickup_seconds_sum    BIGINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'sum of (completed_at - last_called_at)',
  pickup_samples        INT UNSIGNED    NOT NULL DEFAULT 0,
  orders_by_hour        JSON            NULL COMMENT '{"7":6,"8":14,...} branch-local hours',
  updated_at            DATETIME        NULL,
  PRIMARY KEY (branch_id, date),
  KEY dbs_venue_date_index (venue_id, date),
  CONSTRAINT dbs_branch_fk FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE CASCADE,
  CONSTRAINT dbs_venue_fk  FOREIGN KEY (venue_id)  REFERENCES venues (id)   ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE platform_settings (
  `key`               VARCHAR(64)     NOT NULL COMMENT 'apns.key_id, apns.p8, wallet.pass_type_id, google.issuer_id, ...',
  value               MEDIUMTEXT      NULL COMMENT 'encrypted with APP_KEY when is_secret = 1',
  is_secret           TINYINT(1)      NOT NULL DEFAULT 0,
  expires_at          DATETIME        NULL COMMENT 'certificate expiry, for warnings',
  updated_by_user_id  BIGINT UNSIGNED NULL,
  updated_at          DATETIME        NULL,
  PRIMARY KEY (`key`),
  CONSTRAINT platform_settings_user_fk FOREIGN KEY (updated_by_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- Seed: plans (prices are placeholders until the client confirms)
-- ---------------------------------------------------------------------
INSERT INTO plans (code, name_en, name_ar, price_per_branch_year, currency, custom_branding, branded_wallet,
                   custom_welcome, can_hide_powered_by, history_months, trial_days, is_active, sort, created_at, updated_at)
VALUES
  ('basic',   'Basic',   'أساسي',  0.00, 'AED', 0, 0, 0, 0,  6, 14, 1, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP()),
  ('branded', 'Branded', 'بهويتك', 0.00, 'AED', 1, 1, 1, 1, 12, 14, 1, 2, UTC_TIMESTAMP(), UTC_TIMESTAMP());
