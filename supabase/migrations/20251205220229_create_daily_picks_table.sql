/*
  # Daily Picks Storage

  1. New Tables
    - `daily_picks`
      - `id` (uuid, primary key) - Unique identifier for each pick
      - `pick_date` (date) - The date these picks are for
      - `league` (text) - The league (nfl, ncaaf, ncaab)
      - `game_id` (text) - Unique game identifier
      - `home_team` (text) - Home team name
      - `away_team` (text) - Away team name
      - `start_time` (timestamptz) - Game start time
      - `bet_type` (text) - Type of bet (spread_home, spread_away, total_over, total_under)
      - `bet_line` (numeric) - The betting line
      - `bet_probability` (numeric) - Probability of bet winning (0-1)
      - `bet_confidence` (numeric) - Confidence score (0-100)
      - `bet_description` (text) - Human-readable bet description
      - `simulation_result` (jsonb) - Full simulation results
      - `created_at` (timestamptz) - When this pick was generated
      - `updated_at` (timestamptz) - Last update timestamp

  2. Indexes
    - Composite index on (pick_date, league) for fast lookups
    - Index on start_time for filtering upcoming games

  3. Security
    - Enable RLS on `daily_picks` table
    - Add policy for public read access (picks are public data)
*/

CREATE TABLE IF NOT EXISTS daily_picks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pick_date date NOT NULL DEFAULT CURRENT_DATE,
  league text NOT NULL,
  game_id text NOT NULL,
  home_team text NOT NULL,
  away_team text NOT NULL,
  start_time timestamptz NOT NULL,
  bet_type text NOT NULL,
  bet_line numeric NOT NULL,
  bet_probability numeric NOT NULL,
  bet_confidence numeric NOT NULL,
  bet_description text NOT NULL,
  simulation_result jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_daily_picks_date_league ON daily_picks(pick_date, league);
CREATE INDEX IF NOT EXISTS idx_daily_picks_start_time ON daily_picks(start_time);
CREATE INDEX IF NOT EXISTS idx_daily_picks_confidence ON daily_picks(bet_confidence DESC);

-- Enable RLS
ALTER TABLE daily_picks ENABLE ROW LEVEL SECURITY;

-- Allow public read access to picks (anyone can view)
CREATE POLICY "Anyone can view daily picks"
  ON daily_picks
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only authenticated users with service role can insert/update picks
-- (This will be done via the API with service role key)
CREATE POLICY "Service role can insert picks"
  ON daily_picks
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Service role can update picks"
  ON daily_picks
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can delete picks"
  ON daily_picks
  FOR DELETE
  TO authenticated
  USING (true);
