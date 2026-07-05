import { ConfigService } from '@nestjs/config';
import { createClient, ClickHouseClient } from '@clickhouse/client';

export function createClickHouseClient(
  config: ConfigService,
  database?: string,
): ClickHouseClient {
  return createClient({
    host: `http://${config.get('CLICKHOUSE_HOST', 'localhost')}:${config.get('CLICKHOUSE_PORT', '8123')}`,
    username: config.get('CLICKHOUSE_USER', 'default'),
    password: config.get('CLICKHOUSE_PASSWORD', ''),
    ...(database ? { database } : {}),
  });
}
