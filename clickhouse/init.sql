CREATE DATABASE IF NOT EXISTS promocodes_analytics;

CREATE TABLE IF NOT EXISTS promocodes_analytics.promocodes
(
    id String,
    code String,
    description String,
    discount_type LowCardinality(String),
    discount_value Float64,
    start_date DateTime,
    end_date DateTime,
    max_uses UInt32,
    used_count UInt32,
    is_active UInt8,
    created_at DateTime,
    updated_at DateTime,
    version UInt64
)
ENGINE = ReplacingMergeTree(version)
ORDER BY (id, code)
SETTINGS index_granularity = 8192;

CREATE TABLE IF NOT EXISTS promocodes_analytics.promocode_usages
(
    id String,
    promocode_id String,
    code String,
    order_amount Float64,
    discount_amount Float64,
    used_at DateTime
)
ENGINE = MergeTree()
ORDER BY (used_at, promocode_id)
SETTINGS index_granularity = 8192;
