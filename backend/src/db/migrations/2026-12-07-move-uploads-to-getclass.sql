-- The API moved from https://gurukela-api.sourcecode.lk to https://getclass.lk/api
-- (the old subdomain had no valid SSL). Rewrite stored upload URLs so existing
-- images, videos, PDFs and slips keep loading. Safe to run more than once.

SET @old_https = 'https://gurukela-api.sourcecode.lk/uploads/';
SET @old_http  = 'http://gurukela-api.sourcecode.lk/uploads/';
SET @new       = 'https://getclass.lk/api/uploads/';

UPDATE instructors SET
  photo_url      = REPLACE(REPLACE(photo_url,      @old_https, @new), @old_http, @new),
  video_url      = REPLACE(REPLACE(video_url,      @old_https, @new), @old_http, @new),
  demo_video_url = REPLACE(REPLACE(demo_video_url, @old_https, @new), @old_http, @new);

UPDATE manual_payments   SET slip_url   = REPLACE(REPLACE(slip_url,   @old_https, @new), @old_http, @new);
UPDATE ads               SET image_url  = REPLACE(REPLACE(image_url,  @old_https, @new), @old_http, @new);
UPDATE seminars          SET banner_url = REPLACE(REPLACE(banner_url, @old_https, @new), @old_http, @new);
UPDATE materials         SET url        = REPLACE(REPLACE(url,        @old_https, @new), @old_http, @new);
UPDATE papers            SET file_url   = REPLACE(REPLACE(file_url,   @old_https, @new), @old_http, @new);
UPDATE paper_submissions SET file_url   = REPLACE(REPLACE(file_url,   @old_https, @new), @old_http, @new);

UPDATE quiz_questions SET
  image_url = REPLACE(REPLACE(image_url, @old_https, @new), @old_http, @new),
  options   = REPLACE(REPLACE(options, @old_https, @new), @old_http, @new);

UPDATE bank_questions SET
  image_url = REPLACE(REPLACE(image_url, @old_https, @new), @old_http, @new),
  options   = REPLACE(REPLACE(options, @old_https, @new), @old_http, @new);

UPDATE settings SET `value` = REPLACE(REPLACE(`value`, @old_https, @new), @old_http, @new)
WHERE `key` = 'pay_qr_url';
