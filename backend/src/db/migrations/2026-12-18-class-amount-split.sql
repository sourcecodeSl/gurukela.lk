-- Internal split of a class price: teacher / advertising / commission 1 / commission 2.
-- Existing rows keep 0s (legacy, unsplit).
ALTER TABLE slots
  ADD COLUMN teacher_amount     INT NOT NULL DEFAULT 0 AFTER price,
  ADD COLUMN ad_amount          INT NOT NULL DEFAULT 0 AFTER teacher_amount,
  ADD COLUMN commission1_amount INT NOT NULL DEFAULT 0 AFTER ad_amount,
  ADD COLUMN commission2_amount INT NOT NULL DEFAULT 0 AFTER commission1_amount;
ALTER TABLE group_classes
  ADD COLUMN teacher_amount     INT NOT NULL DEFAULT 0 AFTER price,
  ADD COLUMN ad_amount          INT NOT NULL DEFAULT 0 AFTER teacher_amount,
  ADD COLUMN commission1_amount INT NOT NULL DEFAULT 0 AFTER ad_amount,
  ADD COLUMN commission2_amount INT NOT NULL DEFAULT 0 AFTER commission1_amount;
