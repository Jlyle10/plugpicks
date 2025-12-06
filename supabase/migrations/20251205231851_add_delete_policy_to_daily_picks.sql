/*
  # Add DELETE policy for daily_picks table
  
  1. Security Changes
    - Add policy allowing authenticated users to delete picks
    - This allows the cron job to clear old picks before inserting new ones
*/

DROP POLICY IF EXISTS "Service role can delete picks" ON daily_picks;

CREATE POLICY "Service role can delete picks"
  ON daily_picks
  FOR DELETE
  TO authenticated
  USING (true);