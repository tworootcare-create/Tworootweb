-- Launch list: people can pick several moments, not just one.
ALTER TABLE "LaunchSignup" ADD COLUMN "moments" "LaunchMoment"[] NOT NULL DEFAULT ARRAY[]::"LaunchMoment"[];

-- Keep every answer already given.
UPDATE "LaunchSignup" SET "moments" = ARRAY["moment"] WHERE "moment" IS NOT NULL;
