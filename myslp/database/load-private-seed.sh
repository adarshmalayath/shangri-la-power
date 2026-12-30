#!/bin/bash
# Runs once, when the MySQL container creates a new database (after init.sql)
if [ -f /private-seed/seed.sql ]; then
  MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot "$MYSQL_DATABASE" < /private-seed/seed.sql
else
  echo "No database/private/seed.sql found: admin login and vouchers are not set up"
fi
