CREATE TABLE IF NOT EXISTS portfolio_visitors (
  visitor_id text PRIMARY KEY,
  visits bigint NOT NULL DEFAULT 1,
  seconds_viewed bigint NOT NULL DEFAULT 0,
  last_seen bigint NOT NULL,
  active_tab text
);
