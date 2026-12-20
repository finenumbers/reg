# Current Phase — production (v1.354.0)

**Status:** in production. Modules beyond Phase 7: phones, groups, cost estimate, RTU management, free numbers, purchased numbers, numbering sync, numbering load, numbering resource, CDR/FTP, geoip/pstn, geography/operators, VoIPmonitor CDR links, month traffic XLSX export, CDR month switcher, CDR month storage/purge, CDR statistics, client traffic detail, tariffs, number masks, marking and MAV, dial exceptions, Eltex SMG CDR, Eltex SMG syslog, Parking RADIUS journal, live transit calls, OPRS calls, cloud PBX domains and numbers, Zabbix graphs, outbound mail.
**Date:** 2026-12-20

## v1.354.0 — Settings shows saved logins and passwords

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings on startup. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. «Настройки» shows the saved login and password for API РТУ, VoIPmonitor, Zabbix, FTP, and mail. An empty password field still leaves the stored password. Private keys and API keys stay hidden. An API key cannot call these routes. Nothing is written to the switch. RTU activation is unchanged.

## v1.353.0 — MCN free prices from the number

This release does not add a migration and does not rewrite catalog rows or the CDR journal on startup. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. If v1.352.0 has not been applied, its migration still runs on this deploy: take a database backup first, let the migrator exit 0, and do not start the new app if migrate stops. Refresh the browser. A free MCN Telecom load stores `price` as «Покупка» and `price2` as «Абонплата». The nested tariff is not stored. Purchased MCN money stays empty. The new prices appear on the next free load. Nothing is written to the switch. RTU activation is unchanged.

## v1.352.0 — Voximplant numbering source removed

The migration `20261207010000_drop_voximplant_source` deletes Voximplant rows from `free_numbers`, `purchased_numbers`, `numbering_free_pstn_excluded`, and `numbering_load_snapshot`. It drops `voximplant_sync_state`, `voximplant_sync_stage`, the Voximplant epoch columns, and `voximplantCredentialsCiphertext`. It does not read `cdr_records` and does not rewrite other providers. The migration is label-free. `lock_timeout` is 15 seconds. `statement_timeout` is 600 seconds. Take a database backup before migrate. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Do not deploy while a numbering chain, a manual load, or a decorate walk is running. Let the migrator exit 0, then start one new app. If migrate stops, the catalog is unchanged; do not start the new app. A failed migration must be marked rolled back before the next attempt. Rolling back the image alone is not enough: the previous image reads the dropped columns. Restore the backup and the previous image together. After migrate, run `VACUUM (ANALYZE)` on `free_numbers`, `purchased_numbers`, and `numbering_free_pstn_excluded`. Do not run `VACUUM FULL`. Refresh the browser. «Синхронизация» and «Загрузка нумерации» no longer show Voximplant. «Загрузить все» goes from MTS Exolve to MCN Telecom, then Finenumbers. «Управление РТУ» rebuilds once because the purchased stamp lost the Voximplant epoch. Nothing is written to the switch. RTU activation is unchanged.

## v1.351.0 — Exolve free load skips unlisted types

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings on startup. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A free MTS Exolve load calls GetFree only for DEF, ABC, and KDU. A directory category for any other type stays available for a purchased layered re-read and is not requested. The free stage log names that type id once. An HTTP 5xx on DEF, ABC, or KDU still leaves the free catalog unchanged.

## v1.350.0 — Faster catalog mask pass

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings on startup. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The decorate walk that fills mask, type, sale, and premium keeps the same tariff, digit-split, and PSTN functions. It looks the mask up from an in-memory index after that generation of the mask file matches the SQL fit, literal, and repeat rules. A mismatch, or a check that has not finished, keeps the previous SQL lookup. A restarted walk continues from the stored cursor. A new mask file checks the index again. A tariff file still resplits ABC and city first, then the mask pass. A source load still decorates only that provider and only the side it wrote.

## v1.349.4 — Parsed counts follow the decorate cursor

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Разобрано» on every numbering source is written when a decorate side starts, from the rows already at or before the cursor. Each batch then adds only the rows it just committed. A restarted walk replaces the stored total instead of adding a new pass on top of it. «Купленные» and «Свободные» stay the last published counts. The progress line recounts once when a provider epoch changes during the walk.

## v1.349.3 — Cost estimate date format DD.MM.YYYY, HH:mm:ss

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» writes «Дата» as `ДД.ММ.ГГГГ, ЧЧ:ММ:СС` (for example `26.11.2026, 01:20:05`) in the result XLSX.

## v1.349.2 — Shown region Crimea collapse, cost-estimate region fallback, bold B

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

Shown «Регион» collapses «Город Севастополь, Республика Крым» and «Республика Крым, Город Севастополь» to «Республика Крым» everywhere the shared helper runs (RTU, free/purchased catalogs, cost estimate, mail). «Расчет затрат» copies «Направление» into an empty «Регион» and makes «B-номер» bold.

## v1.349.1 — Cost estimate per-minute price column

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» inserts «Цена» before «Стоимость»: the catalog per-minute price for the matched B-number ABC (including local and registry-miss rows when a tariff match exists). The footer total still sums only «Стоимость».

## v1.349.0 — Cost estimate region, call-type rename, OPRS dash

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» renames «Тип» to «Тип звонка» and «География нумерации» to «География нумерации (реестр МинЦифры)». It inserts «Регион» after «Направление»: tariff region with the same Moscow/Petersburg collapse as «Управление РТУ», and for «Мобильные РФ» / mobile type the collapsed PSTN geography. Empty «Сеть ОПРС» on non-mobile rows becomes «-» (black registry-miss rows stay empty).

## v1.348.3 — Cost estimate Excel number formats and green total

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» writes «A-номер» and «B-номер» as Excel numbers (`0`, no thousands separator; `+` is stripped). «Секунды» and «Минуты» use `#,##0`; «Стоимость» uses `#,##0.00`. The footer total is a number in that same charge format, with green fill `00B050`, bold text, and a medium black border on the charge cell only.

## v1.348.2 — Cost estimate column titles and alignment

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» renames output columns to «Сеть ОПРС» and «Оператор связи (реестр МинЦифры)». Header titles are centered. Text columns are left-aligned; «Секунды», «Минуты», and «Стоимость» (including the total) are right-aligned.

## v1.348.1 — Cost estimate black registry miss and local dash

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» paints «Нет в реестре МинЦифры» rows black with white text (not red). Rows with type «Местный» show `-` in «Стоимость» (excluded from the total). Bold «Мобильный» and empty charge for registry-missing mobile/intercity stay.

## v1.348.0 — Cost estimate datetime, bold mobile, registry miss

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» writes Excel date cells as `YYYY-MM-DD HH:mm:ss` without a GMT suffix. Rows with type «Мобильный» use bold text. For «Местный», «Мобильный», or «Междугородный» without a PSTN operator the row is painted saturated red, «Оператор связи» and «География нумерации» are «Нет в реестре МинЦифры», and «Стоимость» stays empty (excluded from the total). «Международный» without an operator is unchanged. OPRS network fills for known mobile operators stay.

## v1.347.0 — Cost estimate A-number and local type

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» requires the input headers «Дата», «A-номер», «B-номер», «Продолжительность». Older three-column files are rejected. An empty A-number is allowed. With both A and B, type can be «Местный» using the same geography rule as telephone traffic; local rows keep direction and leave charge empty. Dates from Excel date cells are written as `YYYY-MM-DD` without a GMT suffix. Calls stay outgoing and successful.

## v1.346.1 — Cost estimate seconds, minutes, and charge total

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The «Расчет затрат» result workbook inserts «Секунды» and «Минуты» between «Направление» and «Стоимость», using the same billable-minute grace as telephone traffic. Data «Стоимость» cells are Excel numbers so formulas work (shown with a comma in Russian Excel). A bold total under that column uses the display form `10 000,33` and stays outside the auto-filter.

## v1.346.0 — Cost estimate from an XLSX call list

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Расчет затрат» sits in the first nav group after «Входящие группы». The operator uploads an XLSX with «Дата», «B-номер» (full E.164), and «Продолжительность» (integer seconds). The response is another XLSX with type (Мобильный / Междугородный / Международный), tariff direction and charge from the same rater as telephone traffic (including the three-second grace), «Сеть» and OPRS row fills for mobile rows, and PSTN operator and numbering geography from `pstn_range_snapshot`. The upload is not stored. An API key cannot call it. An incomplete OPRS operator map returns 503.

## v1.345.1 — ABC digit facet search and supplier header aliases

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Управление РТУ», «Свободные номера», and «Купленные номера», the ABC column menu finds a full digit code such as `739155` for the screen text `7 (39155)`. Substring search on that screen text stays. «Загрузить поставщиков» still needs the four headers «Категория», «Поставщик», «ABC», «Номер». A Cyrillic «АВС» header and a BOM on the first row are accepted. The full RTU export is still not a supplier file.

## v1.345.0 — Supplier upload uses ABC and «Номер»

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Загрузить поставщиков» accepts only the first four headers «Категория», «Поставщик», «ABC», «Номер». «ABC» and «Номер» identify the endpoint and are not stored. Display values from «Управление РТУ» work, for example `7 (383)` with `3999999` and `7 (913)` with the local part. A raw screen pair such as `903` with `9039900` also matches. An empty «ABC» with the full number in «Номер» is allowed. A row with «ABC» and an empty «Номер» is rejected. Old files with «Город» or «Телефонный номер» are rejected. The full RTU export is still not a supplier file. Keep «ABC» and «Номер» as text in Excel.

## v1.344.0 — Summary letter without «Исключенные»

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The numbering summary letter no longer lists excluded free PSTN misses under «Исключенные». Problem tables are «Свободные» (mask) and «Купленные» only; empty sections are omitted. Registry «Ошибки» for free still count mask problems, in-catalog PSTN misses, and excluded rows for sources that loaded free successfully. Decorate, purge, and `numbering_free_pstn_excluded` are unchanged.

## v1.343.0 — Drop free numbers without a unique PSTN operator

This release migrates: it creates `numbering_free_pstn_excluded` and a partial index on `free_numbers(pstn_hits)`. It does not rewrite the CDR journal or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. After migrate, let decorate catch up once so free PSTN misses leave the catalog. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

When decorate is idle and `pstn_range_snapshot` is non-empty, free rows with `pstn_hits` 0 or 2 move in chunks of 1000 into `numbering_free_pstn_excluded` and leave «Свободные номера». Purchased rows stay. An empty snapshot does not purge. A free publish clears that provider's excluded rows in the same transaction. The summary letter adds «Исключенные» for those free PSTN misses, keeps «Свободные» for other free problems, and keeps «Купленные» unchanged; empty sections are omitted. Registry «Ошибки» for free still count excluded and any in-catalog PSTN misses.

## v1.342.0 — Summary PSTN from range snapshot for «Вручную»

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The numbering summary letter scores «Вручную» «Нет оператора связи» from `pstn_range_snapshot`, the same covering-range rule as catalog decorate. An empty `pstn_phone_cache` row is no longer a problem by itself. Decorate and the letter match `8…`, `7…`, and bare 10-digit forms to `7`+national for that lookup only; stored catalog `e164` is not rewritten. The operator column on «Управление РТУ» still reads the phone cache.

## v1.341.0 — Faster decorate pause and clearer sync status

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

Decorate and tariff resplit keep batches of 1000 and a 60-second batch transaction. The pause between successful batches is 500 ms instead of one second. Lease freshness stays two minutes. A live numbering load still blocks decorate with a five-second retry.

On «Синхронизация», a global mask pass names the side in the queue (`Маски, свободные.` / `Маски, купленные.`) and keeps the remainder banner between batches of one phase. The remainder clears when that phase finishes, so it does not stick on the next step. «Разобрано» is unchanged.

A Runexis purchased load audits as `runexis.purchased`. A free load stays `runexis.free`. The audit labels name free and purchased separately.

## v1.340.1 — Marking stats test typecheck

v1.340.0 did not publish an image. The marking stats purge test mocked `$queryRaw` with a zero-argument callback, and the production type check rejected the build. This release keeps the v1.340.0 behavior below. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

## v1.340.0 — Mail Enter, MAV weight in marking stats

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Настройки» → «Почта», Enter in «Кому» starts a new line. Enter in the other fields still does not save or send.

«Статистика маркировки» counts two events for an OPRS call whose A-number has a non-empty matching «МАВ» cell for that network. A call without that MAV stays one event. «Внешние сети» stays one. «Количество номеров» is unchanged. The sum of «Итого» can exceed the OPRS row count for those A-numbers. The weight uses the current catalog, so every month recalculates after an import. The in-process stats cache includes `marking_import_state.generation` and clears after a successful import.

On «Маркировка и МАВ», a non-empty «МАВ …» cell is saturated blue with white letters, the same fill as «МАВ» on «Звонки в ОПРС».

## v1.339.0 — Summary letter errors column and split problems

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The numbering summary letter adds «Ошибки» on each registry table before «Время загрузки». That cell is the parse-problem count for the source on that side; a positive count is red. Problem numbers are two tables, free then purchased, sorted by the whole number. Each side shows at most 100 rows. The already sent letter is not sent again.

## v1.338.0 — Numbering summary layout

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The numbering summary letter uses bordered tables. Free counts are green, purchased counts are blue, errors are red, and «Вручную» with the problem total is violet. Headers are centered. Names and places stay left. Numbers and the load time stay right. The already sent letter is not sent again.

## v1.337.0 — Summary letter mask and ABC

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A found mask counts as resolved in the numbering summary. An empty type, sale, or premium does not. The letter still lists a missing mask, a purchased number that is not in RTU equipment, and a number with no single PSTN range. «ABC» uses the same text as the tables on the site. The already sent letter is not sent again.

## v1.336.0 — Parsed count on sync cards

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Разобрано» on «Синхронизация» is the rows of that source at or before the decorate cursor. A refresh during an open mask or provider pass no longer keeps a count carried over from an earlier pass. While the tariff pass is running the cell is 0. A finished pass still shows the last free and purchased totals. Aurora still shows its free total. After the pass name includes the side, the page poll reads one state row and does not scan the catalogs.

## v1.335.0 — Numbering summary mail

The migration `20261121050000_numbering_summary` adds nullable `pstn_hits` on `free_numbers` and `purchased_numbers`, and an empty `numbering_load_snapshot`. It does not rewrite catalog rows and does not read `cdr_records`. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let the migrator exit 0, then start one new app. If migrate stops, do not start the new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A finished group load on «Синхронизация» sends one letter, «Загрузка телефонной нумерации», to the saved mail addresses. That is the 17:00 UTC run and «Загрузить все». A single source button does not send. A chain that stops before the end does not send. «Управление РТУ» shows «Вручную» for an equipment number that is not in the purchased catalog. The label appears on the next screen publish. The mail password stays ciphertext. An unconfigured mailbox skips the letter and does not fail the chain.

## v1.334.0 — Outbound mail

The migration `20261121030000_smtp_outbound` adds empty SMTP columns on `app_settings`: host, port, username, password ciphertext, From, and recipients. It does not rewrite a row and does not read `cdr_records`. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let the migrator exit 0, then start one new app. If migrate stops, do not start the new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Настройки» has «Почта». It only sends. There is no inbox and no IMAP. The port is 465 or 587. The password stays ciphertext and an empty field leaves it. «Сохранить» does not send. «Проверить» sends one fixed letter to the saved addresses. Enter does not send. An API key cannot call these routes. The `app` container must reach the mail host on the chosen port. No new port is published.

## v1.333.1 — The v1.333.0 image did not publish

v1.333.0 did not publish an image. The Finenumbers progress callback could return no promise, and the production type check rejected the build. This release keeps the v1.333.0 behavior below. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

## v1.333.0 — Seven reads when a numbering list moves

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A changed total on MCN Telecom, Voximplant, Finenumbers, and a Runexis free code is read again from the start, up to seven attempts. The seventh shift leaves the previous catalog. A short page, a timeout, and a transport failure still retry that same request once. UIS, MTS Exolve, SipOut, Aurora Telecom, and purchased Runexis still stop on the first change.

Finenumbers keeps one «Загрузить», which still replaces both catalogs. «Скачать лог» sits beside it at the same widths as the other cards. The log is `data/numbering-sync/finenumbers.txt`. The next load removes `finenumbers-purchased.txt` and `finenumbers-free.txt`. A page line names the attempt. The file then records the free total and the purchased total.

On «Синхронизация», «Купленные загружены» and «Свободные загружены» use the same spacing as the count rows. The purchased count is blue, the free count is green, and «Купленные», «Свободные», and «Разобрано» are bold.

## v1.332.0 — Decorate only the loaded side

The migration `20261119110000_decorate_side_scope` adds an empty scope column for each numbering source on `numbering_catalog_state`. Empty means both sides, so a pass already open keeps walking both. It does not read `cdr_records` and does not rewrite catalog rows. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let the migrator exit 0, then start one new app. If migrate stops, do not start the new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A purchased load now decorates only that provider's purchased rows. A free load decorates only its free rows. Aurora Telecom and Finenumbers still decorate both, because one publish changes both catalogs. A mask file, a tariff file, the PSTN pass, and clients still walk both catalogs. «Покупка» and «Абонплата» on purchased Runexis numbers still come from `installationCost` and `subscriptionFee` at publish. `meraPrice` is not stored there. «Продажа» is still the mask price, written by the decorate pass of that side.

On «Синхронизация», «Загрузить купленные» sits beside «Скачать лог купленных», and «Загрузить свободные» sits beside «Скачать лог свободных». Every load button has one width. Every log button has one width.

## v1.331.0 — Separate purchased and free loads

The migration `20261119090000_sync_side_loads` adds `purchased_loaded_at` and `free_loaded_at` on the eight sync-state rows, copies the old `loaded_at` into both, then drops `loaded_at` and `duplicates_dropped`. It does not read `cdr_records` and does not rewrite catalog rows. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let the migrator exit 0, then start one new app. If migrate stops, do not start the new app. Do not deploy while a numbering chain or a manual load is running. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Синхронизация» no longer shows «Дубликаты». SipOut, Runexis, UIS, MTS Exolve, Voximplant, and MCN Telecom each have «Загрузить купленные» and «Загрузить свободные». A successful button deletes that provider's old rows of that side and writes the new set. The other side stays, so the same number can be in both catalogs. Aurora Telecom has «Загрузить свободные»; that load still writes free rows and clears purchased Aurora rows. Finenumbers keeps one «Загрузить» and still writes both catalogs together. Each of those six sources, and Finenumbers, has two logs. Aurora keeps one log. Enter does not start a load.

«Загрузить все» runs SipOut purchased, SipOut free, Runexis purchased, Runexis free, UIS purchased, UIS free, Aurora Telecom free, MTS Exolve purchased, MTS Exolve free, Voximplant purchased, Voximplant free, MCN Telecom purchased, MCN Telecom free, then Finenumbers. A failed purchased stage does not start that source's free stage. Cancel and process stop do not open the tail. The chain still waits for decorate between stages and still runs at 17:00 UTC. A process start does not catch a window that has already begun.

## v1.330.0 — Request gate runs as the Node.js proxy

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The request gate moves from `middleware.ts` to `proxy.ts` and runs on Node.js. Login redirects, the anonymous API 401, and the `reg_` key pass-through stay the same. Leave `proxyClientMaxBodySize` at `200mb`. Supplier, tariff, and RTU XLSX uploads still reject a file above 20 MiB. Replace the `app` container. Do not recreate Postgres or `smg-syslog` for this release. Do not deploy during the 17:00 UTC numbering chain.

## v1.329.0 — Technical cleanup

This release does not migrate and does not rewrite catalog rows, the CDR journal, or settings. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

No screen, route, or response changes. The code that nothing called is removed: the old DID client and its table-export branch, the DID test rate limiter, unused helpers, constants, and types, and unused test-only hooks. The job action registry is now a type list of the allowed codes. The migration gate in `scripts/cdr-post-migrate.mjs` lists the 26 migrations that were missing from it. A test fails when a new migration is not classified, or when a label-free migration rewrites CDR labels. ESLint ignores the generated `dist` folder and warns about unused variables that do not start with `_`.

The Docker Compose files no longer mount the `reg_smg_cdr_inbox` volume. Existing data on a host stays there. After the new app runs, remove that volume by hand with `docker volume rm reg_smg_cdr_inbox` if nothing uses it. `.env.example` documents the syslog settings `SYSLOG_BIND_PORT`, `SYSLOG_ADVERTISE_PORT`, `SMG_SYSLOG_DIR`, `SMG_SYSLOG_DROP_UID`, and `SMG_SYSLOG_DROP_GID`.

The docs now match the code. The registrations poll interval is fixed at 30 seconds and is not set in Settings. The poll route and the phone request route do not exist. The home page is the Dashboard. The job queue runs three jobs at a time.

## v1.328.0 — Chain at 17:00 UTC, nav clocks, and red RTP rows

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The numbering chain runs at 17:00 UTC. The card shows that hour in the display zone: 20:00 in Europe/Moscow, 00:00 the next day in Asia/Novosibirsk. A process that starts at 17:00:00 UTC waits until the next day. A chain already running at 17:00 is not queued again. Restart does not resume a chain. «Загрузить» and «Загрузить все» still start immediately. The new hour applies when the process starts. A process that is still on v1.327.0 at 17:00 UTC keeps its 18:00 timer. Deploy before 17:00 UTC so today's chain runs at the new hour. A deploy between 17:00 and 18:00 UTC skips today's chain. «Загрузить все» starts it by hand. Do not deploy while a chain is running.

«Синхронизация» paints the Settings clock red. «Звонки в ОПРС» paints the UTC clock red. The label stays black.

«Операторы связи», «География звонков», and «Сырые данные» paint a non-blocked row saturated red when RTP is «Нет», the same as «Телефонный трафик». A blocked number stays black. The «Нет RTP» checkbox stays on «Телефонный трафик» and «Звонки в ОПРС». OPRS paint is unchanged. An empty GUI URL, or a link matched before v1.320.0, leaves the row unpainted.

## v1.327.0 — Purchased provider prices

The migration `20261118210000_purchased_provider_prices` renames `purchased_numbers.purchase` to `sale` and adds empty `purchase` and `subscription`. It rewrites no row. It does not read `cdr_records`. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let the migrator exit 0, then start one new app. If migrate stops, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Купленные номера» shows «Покупка», «Абонплата», and «Продажа» in the same places as «Свободные номера». «Покупка» and «Абонплата» are the provider prices. «Продажа» is the mask price that this column used to store as «Покупка». The stored mask prices move with the column. Runexis stores `installationCost` and `subscriptionFee`. MTS Exolve stores `install_fee` and `subscription_fee`. Voximplant stores `phone_price` as «Абонплата» in the account currency and leaves «Покупка» empty. A bad price leaves that cell empty and keeps the number. SipOut, UIS, Aurora Telecom, MCN Telecom, and Finenumbers leave both provider cells empty. The prices appear after the next load of that source. `GET /api/purchased-numbers` returns `purchase` as the provider price, `subscription` as the provider subscription, and `sale` as the mask price.

## v1.326.0 — Blue MAV cell and cost sort

This release does not migrate and does not rewrite CDR rows. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Звонки в ОПРС», a «МАВ» cell with text is saturated blue with white letters. A blank cell stays on the row color. A blocked number stays black. The column menu stays. The xlsx is unchanged.

On «Телефонный трафик» and «Сырые данные», «Стоимость» is the same sort button as «Секунды». The first click sorts by cost descending and reloads the list. The second click sorts ascending. The third click clears it. A blank or non-numeric cost stays after every number. Equal costs are ordered by `cdr_id`. «Минуты» stay a plain label. Turning one sort on clears the others. The first click on «Время» still does not reload the list, unless «Секунды» or «Стоимость» was already sorting. «Сбросить фильтры» and a new month clear the cost sort. On «Сырые данные», `elapsed_time` and `term_elapsed_time` keep their menus and do not sort. A cost sort reads the selected month under the 60-second CDR read limit. There is no new index. The month traffic workbook is unchanged.

## v1.325.0 — CDR seconds sort without a search menu

This release does not migrate and does not rewrite CDR rows. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Телефонный трафик», «География звонков», «Операторы связи», and «Звонки в ОПРС», «Секунды» is only the sort button, the same button as «Время». The first click sorts by duration descending and reloads the list. The second click sorts ascending. The third click clears it. A blank or non-numeric duration stays after every number. Equal durations are ordered by `cdr_id`. «Минуты» and «Стоимость» are plain labels. Turning one sort on clears the other. The first click on «Время» still does not reload the list, unless «Секунды» was already sorting. «Сбросить фильтры» clears both. The open OPRS xlsx follows the same order. An active sort button is highlighted. On «Сырые данные», `elapsed_time` and `term_elapsed_time` keep their menus and do not sort. «Стоимость» there is a plain label. A seconds sort reads the selected month under the 60-second CDR read limit. There is no new index.

## v1.324.0 — OPRS Calltrace and time headers match traffic

This release does not migrate and does not rewrite CDR rows. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Звонки в ОПРС», «Calltrace In» and «Calltrace Out» are plain labels, the same as on «Телефонный трафик». The cell link is unchanged. «Время» is only the sort button, the same button as on «Телефонный трафик». The first click marks descending order and does not reload the list. «Дата» and the other column menus stay. The left navigation label slot is 144px so «Телефонный трафик» does not scroll sideways. The right border stays on a whole pixel.

## v1.323.0 — Absent RTP checkbox reads an index

The migration `20261118160000_rtp_leg_index` adds nullable `out_host`, `in_host`, `out_audio`, `in_audio`, and `cdr_date` on `cdr_voipmonitor_links`. It does not read or update `cdr_records`. The migration is label-free. `lock_timeout` is 15 seconds. The migrator then fills those columns from the stored Calltrace JSON and the CDR date, sets the three text columns `NOT NULL`, and builds two partial indexes. That fill reads `cdr_date` by primary key and does not rewrite a CDR row. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let the migrator exit 0, then start one new app. If migrate or the fill stops, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Нет RTP» on «Телефонный трафик» and «Звонки в ОПРС» reads that index. The host is the same `URL.host` the row paint compares, so a changed GUI host stays correct. A lone checkbox does not scan the month. «Неуспешный» on «Звонки в ОПРС» still shows unsuccessful calls whose RTP is not «Нет». «Неуспешный» on «Телефонный трафик» is unchanged. The status column still means the stored status. Calltrace text and the RTP column on «Сырые данные» still parse the link.

## v1.322.0 — OPRS unsuccessful checkbox is the black tail

This release does not migrate and does not rewrite CDR rows. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Звонки в ОПРС», «Неуспешный» shows unsuccessful calls whose RTP is not «Нет». The red tail stays under «Нет RTP», including a successful call with that RTP, which is not painted. The two checkboxes together show both sets. The status column still means the stored status. «Неуспешный» on «Телефонный трафик» is unchanged. The OPRS xlsx follows the open checkbox.

## v1.321.0 — Absent RTP is red

This release does not migrate and does not rewrite CDR rows. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Телефонный трафик» and «Звонки в ОПРС» no longer show the RTP column. «Сырые данные» still shows it after Calltrace Out. A traffic row whose RTP is «Нет» is saturated red, above the other row colors. A blocked number stays black. On «Звонки в ОПРС» the black tail of a «Неуспешный» call turns that same red only when RTP is «Нет». The other unsuccessful tails stay black. A successful OPRS call is not painted for RTP. Both screens add the checkbox «Нет RTP». It is combined with the other checkboxes. On «Звонки в ОПРС» the «Неуспешный» checkbox is a black badge. The OPRS xlsx follows the open filter and no longer has the RTP column. The month traffic workbook is unchanged.

## v1.320.0 — RTP on the CDR tables

This release does not migrate and does not rewrite CDR rows. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A new VoIPmonitor match stores whether `codec_a` or `codec_b` was present on each leg. «Телефонный трафик», «Звонки в ОПРС», and «Сырые данные» show «RTP» after Calltrace Out. «Есть» and «Нет» follow the outgoing link. The incoming link is used only when the outgoing link is not shown. A link matched before this release stays blank. The column is not a CDR field. On «Звонки в ОПРС» the filter uses the same host check as Calltrace, and the xlsx includes the column. The month traffic workbook does not. «Задачи» adds «кодек у N из M» on the hour line. Zero known codecs means this GUI did not send `codec_a` or `codec_b`.

## v1.319.0 — Moscow and Petersburg region labels

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Управление РТУ», «Свободные номера», and «Купленные номера», «Регион» shows «Московская область» for «Московская область, Город Москва» and «Город Москва, Московская область». It shows «Ленинградская область» for «Ленинградская область, Город Санкт-Петербург» and «Город Санкт-Петербург, Ленинградская область». A city of «Мобильные РФ» still shows geography in that cell, and these four labels collapse after that choice. «География» stays the stored text. The stored region stays the tariff region. A filter, a facet, and the XLSX use the same cell. An empty geography on a mobile row still leaves «Регион» empty until the PSTN fill, which applies the same collapse.

## v1.318.0 — Catalog category, mobile region, chain at 18:00 UTC

The migration `20261117210000_drop_catalog_category` drops `category` from `free_numbers` and `purchased_numbers`. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate: the old process still inserts `category`. Let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Категория» is gone from «Свободные номера» and «Купленные номера». «Управление РТУ» still has «Категория». On those three screens, a city of «Мобильные РФ» shows that row's geography in «Регион». An empty geography leaves «Регион» empty. The stored region stays the tariff region. Decorate does not write region from geography. A region filter on «Управление РТУ» reads the live PSTN cache, the same as «География». The default page still limits before that join. The numbering chain runs at 18:00 UTC. The card shows that hour in the display zone: 21:00 in Europe/Moscow, 01:00 the next day in Asia/Novosibirsk. A process that starts at 18:00:00 UTC waits until the next day. A chain already running at 18:00 is not queued again. Restart does not resume a chain. «Загрузить» and «Загрузить все» still start immediately. The new hour applies when the process starts.

## v1.317.0 — MCN reads a slow page again

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

An MCN Telecom request waits 90 seconds. A timeout says «Площадка не ответила.» and the same page is read again. Accepted pages stay. Cancel and process stop leave the catalog. A rejection or an oversized body still stops the country. The walk refreshes its lease before every request. The access check does not take the lease.

## v1.316.0 — Range lookup uses the span index

The migration `20261117180000_pstn_range_span` adds `btree_gist` and a GiST index on the stored range snapshot. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout` or the extension, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A free or purchased batch still writes the tariff cells, the mask, and the mask type. Operator and geography are written when exactly one stored range covers the number. The local-part cast stays inside `CASE`. «Разобрано» climbs with the committed batches. A failed snapshot swap leaves the previous snapshot. The sentence under «Загрузить все» on «Синхронизация» is gone.

## v1.315.0 — Parse before the range download

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A source whose epoch is ahead is parsed before the national range download. The download and the catalog-wide PSTN walk stop when that epoch is open, then continue. «Разобрано» climbs with the source batches. A stopped download leaves the stored snapshot.

## v1.314.0 — Parse fills tariff, mask, and PSTN

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A source whose epoch is ahead is parsed before the catalog-wide PSTN walk. Each free and purchased batch writes the tariff cells, the mask, the mask type, and operator and geography from the stored range snapshot. «Разобрано» climbs with those batches. The snapshot is still compared first. A failed range read leaves the previous cells.

## v1.313.0 — Finenumbers copies the number

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

Finenumbers writes the expanded number and the tariff cells. Purchase, subscription, mask, client, operator, and geography stay empty, the same as the other sources. The shared pass fills operator and geography from the PSTN range snapshot. The sentence under the Finenumbers card on «Синхронизация» is gone. An English database error is not shown on the card.

## v1.312.0 — Finenumbers cursor page

This release does not migrate and does not rewrite catalog rows or the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

PSTN returns `totalRows` 0 on a ranges page that already has a cursor. Finenumbers keeps the total locked by the first page and reads the rest. The list still publishes only when the accepted rows equal that total and the summary matches. A short page leaves the previous Finenumbers rows. The same page reader fills «Оператор связи» and «География» from the stored range snapshot.

## v1.311.0 — Finenumbers source, no DID

The migration `20261117150000_finenumbers_source` adds the Finenumbers lease, draft, and epoch, and a PSTN range snapshot. It drops `didBaseUrl`, `didApiTokenCiphertext`, `geography_did_sources`, and `geography_did_state`. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before migrate. Let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

Finenumbers is last on «Синхронизация» and last in the 22:00 chain. It has no secret. «Загрузить» and «Загрузить все» start immediately. Enter does not start a load. A source without a saved secret is still skipped. The walk reads PSTN ranges of INN 5406978329, expands each range, and marks a number purchased when it is already in «Телефонные номера». The previous Finenumbers rows stay unless the counts match. «Источник» is the purchased provider as stored. One key with several providers stays empty. «Нет в РТУ» is a purchased number absent from the phone snapshot. «Оператор связи» and «География» are filled from the PSTN range when exactly one range covers the number. A failed range read keeps the previous cells.

## v1.310.0 — Sync page counts

The migration `20261117020000_sync_card_counts` adds `loaded_at` and `duplicates_dropped` on the seven source state rows, and seven parsed counters plus `parsed_pass` on `numbering_catalog_state`. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Синхронизация» shows the next 22:00 UTC in the display zone as `HH:mm, dd.MM.yyyy`, then each source with its last successful load time and a borderless count table. «Загрузить все» and «Загрузить» are black. «Скачать лог» is white and stays in the row when there is no log. The host stays in the confirm dialog. Enter, cancel, and close do not send. While the chain runs, the separate «Загрузить» buttons stay disabled. The chain still uses `last_finished_at` to see that a source finished. The card time is `loaded_at`, written only when that publish commits. A failed load does not change it. `loaded_at` is copied from `last_finished_at` only where `last_error` is null. A card with an error shows «—» until the next successful load.

«Купленные» and «Свободные» follow the current draft only after that side has started. An empty draft before the first staged row keeps the previous number. An empty finished side shows 0. Aurora Telecom has no «Купленные» row. Its free cell stays on the previous total until every link is parsed and the draft is inserted, then it jumps once. «Дубликаты» is the count of copies that were not stored, written only on a successful publish. Until the next successful load of that source the cell is 0. A failed walk does not zero it after that. «Разобрано» is the per-source counter stored with the mask cursor. It is not a count of the catalog. While a tariff or mask file is still being applied, every card shows that counter, including 0 through the tariff pass, then the number climbs as mask batches commit. A successful load of one source sets only that card to 0, then its own pass climbs it. When the debt is closed, the cell is the last free plus purchased total. Aurora Telecom is the last free total only, so a fresh zero column does not wipe an already parsed catalog. The lines do not show a phone number or a price.

## v1.309.0 — Mask pass keeps its place

The migration `20261117010000_catalog_decorate_cursor` adds resplit, mask, and client counters, a client hash, and the last committed batch on `numbering_catalog_state`. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The first start after this deploy has no saved batch, so an in-progress mask pass starts once at the first free number of the source that is still behind. The next restart continues from the last committed id. A tariff file refreshes ABC, the local number, city, and region in batches of 1000 before the masks, with one second between batches and a 60-second batch transaction. A mask file refreshes masks after that. A phone snapshot refreshes clients only when the set of endpoint number and «Описание» changed. An unchanged phone read does not start that pass. Any error waits 5 seconds and repeats the same id. There is no give-up. «Управление РТУ» retries until its stamps match. A phone sync waits for that pass. The numbering chain does not run on boot. It runs at the next 22:00 UTC, or from «Загрузить все». The lines do not show a phone number or a price.

## v1.308.0 — Numbering chain at 22:00 UTC

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. Runexis page rules of v1.307.0 stay. Deploy restarts an in-progress mask pass from the first free number. The chain does not run on boot. The first run is the next 22:00 UTC, or «Загрузить все» at the top of «Синхронизация».

«Загрузить все» confirms the seven sources, then reads them in page order: SipOut, Runexis, UIS, Aurora Telecom, MTS Exolve, Voximplant, MCN Telecom. Each source replaces only its own rows. Masks of that source finish before the next source starts. There is no extra pause between sources. Mask batches are 1000 rows, with one second between batches and a 60-second batch transaction. The card of the source being matched shows how many free or purchased numbers remain. A source without a saved secret is skipped. One failure does not roll back a catalog already written. «Уже выполняется.» and the vacuum sentence retry the same source. Enter, cancel, and close of the confirm dialog do not send. Chain «Отмена» does not open another source after the current read. Cancel during publishing still writes that catalog, matches its masks, and continues. A second chain does not start. While the chain runs, the separate «Загрузить» buttons stay disabled. The same chain runs every day at 22:00 UTC. A process that starts at or after 22:00 waits until the next day. If a chain is already running at 22:00, another one is not queued. Restart does not resume a chain. An API key cannot start it. The lines do not show a phone number or a price.

## v1.307.0 — Runexis showcase pages of 1000

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, UIS, Aurora Telecom, MTS Exolve, Voximplant, and MCN Telecom are unchanged.

Runexis «Загрузить» still reads the partner list first (`limit=30`), then the code directory, then each showcase code. A showcase page asks for `limit=1000` and `region_codes[0]`. `city_ids` is not sent. A code is stored only when one pass has as many unique numbers as the `meta.total` locked on its first page. A changed total, a repeated number, a short page, or a number from another code discards that pass and reads the code again from page 1, up to three times. The third failure leaves both catalogs. A timeout, an HTTP error, or a page whose `meta.limit` is not 1000 stops the walk on that request. A number that appears in two codes stays one row. A purchased number stays purchased. The screen «Витрина, принято» counts stored codes plus the unique numbers of the current pass, and drops back when that pass is discarded. «Проверить доступ» is access only when the first showcase page holds `min(meta.total, 1000)` numbers of that code. An empty total is access. Run «Проверить доступ» before «Загрузить». Do not start «Загрузить» when the check is HTTP 400, a short page, a wrong page size, or waits about a minute. A failed read leaves the catalogs. The stage log names the code, the page, the attempt, and both totals when the total changes. It has no password, token, URL, or phone number.

## v1.306.0 — Runexis flat showcase code

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, UIS, Aurora Telecom, MTS Exolve, Voximplant, and MCN Telecom are unchanged.

Runexis «Загрузить» still reads the partner list first, then the code directory, then the showcase one three-digit code at a time. The code is sent as `region_codes[0]`. `city_ids` is not sent. A showcase number that does not start with `7` and that code fails the page and publishes nothing. A walk that stages no free number does not publish either catalog. The unfiltered showcase is not called. «Проверить доступ» is on «Загрузка нумерации». It reads the first partner page, the code directory, and one showcase page of the first code, and applies the same code check. It does not write catalogs or the stage log. Run «Проверить доступ» before «Загрузить». A check that returns in a moment can be followed by «Загрузить». A check that waits about a minute and then says the platform did not answer means the flat code still does not narrow the list: do not start «Загрузить». A failed page still leaves both catalogs. A JSON `message` from an HTTP 400 or an HTTP 500 may be shown, at most 200 characters, and is dropped when it contains a URL or a secret word. HTTP 400 is one attempt. The stage log has no password, token, or URL. The red line on the sync card changes only when the next «Загрузить» finishes.

## v1.305.0 — MCN Telecom free page

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, Aurora Telecom, MTS Exolve, and Voximplant are unchanged.

A free MCN Telecom walk page asks for 2000 numbers. The access check and the recount still ask for 25. A country is published only when one pass keeps the same `totalNumbers`, the accepted rows equal that total, and the recount matches it. A changed total, a differing recount, or a repeated number discards that pass and reads the country again, up to five times. A short page still does not advance. A page of 25 while 2000 was requested stops the country and leaves the catalogs. A failed read leaves the catalogs. The stage log has no token, no URL, no phone number, and no price.

## v1.304.0 — MCN Telecom numbers

The migration `20261116191000_mcn_source` adds `mcnApiKeyCiphertext` and empty `mcn_sync_state` and `mcn_sync_stage` tables, plus `mcn_epoch` and `mcn_done` on `numbering_catalog_state`. The counters start at 0, so this deploy does not fill masks again. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, Aurora Telecom, MTS Exolve, and Voximplant are unchanged.

«Загрузка нумерации» stores one MCN Telecom token. Saving it does not call the platform. «Проверить доступ» reads one purchased page of type `common`, the country directory, and one free page of the first country whose prefix is 7. It does not publish. «Загрузить» reads purchased numbers of type `common`, then free numbers for every country whose prefix is 7. A successful write replaces the MCN Telecom rows in both catalogs, including a shorter or empty list. A failed read, a cancel, or a directory with no prefix 7 leaves the catalogs. A short free page is not kept and does not advance. Free «Покупка» is `price_setup` and «Абонплата» is `price_per_period`. Purchased money stays empty. The token stays ciphertext. The stage log has no token, no URL, no phone number, and no price. An API key cannot start the stage. The first production load should compare `totalNumbers` with the expected stock. The free page size stays 25 until the live spec names another ceiling. A 429 leaves the previous catalog.

## v1.303.0 — Voximplant raised free total

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, Aurora Telecom, and MTS Exolve are unchanged.

A free Voximplant page raises the total locked on the first page when the accepted rows plus that page equal the page's larger total. A recount that repeats the first page total still accepts that selection. A larger total that is not equal to the rows does not extend the read. A repeated free number is read once more, and the next repeat does not publish. Purchased pages still discard every changed total. A failed read leaves the catalogs.

## v1.302.0 — Voximplant free tail

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, Aurora Telecom, and MTS Exolve are unchanged.

A free Voximplant page that brings the accepted count up to the total locked on the first page is kept, even when that page reports a different total. The locked total is not replaced. The recount must still match it. Any other change of the total discards that selection and reads it once more. A second change does not publish. Purchased pages still discard every changed total. The stage log adds the row count of a page. It still has no key, no URL, no phone number, and no price.

## v1.301.0 — Voximplant numbers

The migration `20261116170000_voximplant_source` adds `voximplantCredentialsCiphertext` and empty `voximplant_sync_state` and `voximplant_sync_stage` tables, plus `voximplant_epoch` and `voximplant_done` on `numbering_catalog_state`. The counters start at 0, so this deploy does not fill masks again. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, Aurora Telecom, and MTS Exolve are unchanged.

«Загрузка нумерации» stores the Voximplant service-account JSON. Saving the key does not call the platform. «Проверить доступ» reads one purchased page, the Russia categories, and one free page when a region would be read. It does not publish. «Загрузить» reads every purchased number, then every Russia region. A successful write replaces the Voximplant rows in both catalogs, including a shorter or empty free list. A failed read, a cancel, or a directory with no regions leaves the catalogs. Free «Покупка» is `phone_installation_price` and «Абонплата» is `phone_price`. Purchased money stays empty. The key stays ciphertext. The stage log has no key, no URL, no phone number, and no price. An API key cannot start the stage.

## v1.300.0 — catalog number when the tariff pair is empty

This release does not migrate and does not rewrite catalog rows or epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, Aurora Telecom, and MTS Exolve are unchanged.

«Свободные номера» and «Купленные номера» show the stored digits in «Номер» when the tariff split left both «ABC» and «Номер» empty. «ABC», city, and region still come only from the tariff table. A row that already has that split is unchanged. No catalog reload is required.

## v1.299.0 — MTS Exolve directory cells

This release does not migrate and does not rewrite catalog rows or Exolve epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, and Aurora Telecom are unchanged.

A reference list whose category belongs to a type that is not in `types`, or a type with no categories, no longer stops the load. DEF, ABC, and KDU are always read. A type with no categories uses the handbook category ids. KDU uses only region `10084`. When that region is absent, the other types are still read. Each free cell asks for 500 numbers. A shorter page is not the end. The cell ends on an empty page, and that empty page is repeated once after numbers were already received. The offset ceiling of one cell is 5000000. Above it the walk does not publish a short list. `random` stays `false` unless one Moscow probe is empty with that field and returns numbers without it. Those probe rows are not stored. The catalog still stores only the number, free «Покупка», and free «Абонплата». Purchased money stays empty. A failed read leaves the catalogs. The stage log has no key, no URL, no phone number, and no price.

## v1.298.0 — MTS Exolve empty page

This release does not migrate and does not rewrite catalog rows or Exolve epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, and Aurora Telecom are unchanged.

An empty purchased list, `{}` or `total` 0, no longer stops the walk before free numbers. A purchased page with `total` greater than 0 and no `numbers` array is an empty page: the walk re-reads by type, category, and region, and publishes only when those parts sum to that total. A list without `total` does not publish. A free cell ends on a short page, including an empty object. A full page of 10 is not the end. One cell can pass several hundred thousand numbers. The offset ceiling of one free cell stays 1000000; above it the walk does not publish a short list. A failed read leaves the catalogs. The stage log has no key, no URL, no phone number, and no price.

## v1.297.0 — MTS Exolve numbers

The migration `20261116080000_exolve_source` adds `exolveApiKeyCiphertext` and empty `exolve_sync_state` and `exolve_sync_stage` tables, plus `exolve_epoch` and `exolve_done` on `numbering_catalog_state`. The counters start at 0, so this deploy does not fill masks again. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, UIS, and Aurora Telecom are unchanged.

«Загрузка нумерации» stores the MTS Exolve key. Saving the key does not call the platform. «Проверить доступ» reads one purchased page, the directory, and the first free cell, and does not publish. «Загрузить» reads every purchased number, then every free cell from that directory. A successful write replaces the MTS Exolve rows in both catalogs, including a shorter or empty list. A failed read, a cancel, or a directory with no cells leaves the catalogs. Free «Покупка» is `install_fee` and «Абонплата» is `subscription_fee`. Purchased money stays empty. The key stays ciphertext. The stage log has no key, no URL, no phone number, and no price. An API key cannot start the stage.

## v1.296.0 — Aurora Telecom CSV encoding

This release does not migrate and does not rewrite catalog rows or Aurora epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, and UIS are unchanged.

An Aurora Telecom file may be UTF-8 or windows-1251. Fields may be separated by a comma or a semicolon. A `Column 1` header is skipped. A file without that header is data. The operator still chooses «Сокращённый» or «Полный». The billing export is the full layout: six columns, the number in the first, «Покупка» in the fourth, and `СВОБОДЕН` in the second. A UTF-16 file, a row that does not match the chosen layout, or an empty set does not publish. Already saved links stay.

## v1.295.0 — Aurora Telecom http links

This release does not migrate and does not rewrite catalog rows or Aurora epoch counters. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, and UIS are unchanged.

An Aurora Telecom link may be `http` or `https`. A non-default port, such as 8080, is part of the address. Saving a link still does not download. Already saved https links stay. A private, local, or service address is still rejected. A redirect is not followed. On an `http` link the CSV crosses the network unencrypted, and the `app` container must be able to open TCP to that host and port. The operator error and the stage log may show the host and that port. They still have no URL and no CSV body.

## v1.294.0 — Aurora Telecom links

The migration `20261116070000_aurora_file_links` clears `aurora_files` and replaces the stored file name with `url_ciphertext`. It does not rewrite catalog rows, does not change the Aurora epoch counters, and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. The `/app/data/aurora` volume is no longer used. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, and UIS are unchanged.

Links saved as local CSV files in v1.293.0 are not converted. Enter the HTTPS links again. Numbers already published stay until the next successful Aurora Telecom load. «Загрузка нумерации» stores each link with an explicit format, «Сокращённый» or «Полный». Saving a link does not download. «Проверить» downloads the list and does not publish. «Загрузить» downloads the same list again. A successful write replaces the free Aurora Telecom rows and clears the purchased Aurora Telecom rows. An empty set, a failed link, or a cancel leaves the catalogs. The address stays ciphertext. The stage log has the host, the format, and the counts. It has no URL and no CSV body. An API key cannot start the stage.

## v1.293.0 — Aurora Telecom CSV

The migration `20261116060000_aurora_source` adds `aurora_epoch` and `aurora_done` on `numbering_catalog_state`, plus the Aurora Telecom lease, draft, and file list. The counters start at 0, so this deploy does not fill masks again. It does not rewrite catalog rows and does not scan the CDR journal. The migration is label-free. `lock_timeout` is 15 seconds. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. The app needs the volume `/app/data/aurora`. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut, Runexis, and UIS are unchanged.

«Загрузка нумерации» stores CSV files for Aurora Telecom. Each file has an explicit format, «Сокращённый» or «Полный». Saving a file does not change the catalogs. «Проверить файлы» parses the saved set and does not publish. «Загрузить» on «Синхронизация» reads those files again. A successful write replaces the free Aurora Telecom rows, clears the purchased Aurora Telecom rows, and then deletes the files. An empty set, a failed file, or a cancel leaves the catalogs and the files. A repeated number keeps the first price. «Покупка» on free numbers is the one-time price from the file. «Абонплата» stays empty. Category stays empty. City and region come from the tariff split. An API key cannot start the stage.

## v1.292.0 — ABC menu shows the cell text

The migration `20261116040000_geography_abc_text` adds `geography_abc_text` and three indexes on `free_numbers`, `purchased_numbers`, and `rtu_screen`. It does not rewrite rows. The migration is label-free, so startup does not rescan the CDR journal. Building the indexes blocks writes on those three tables until migrate finishes. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Управление РТУ», «Свободные номера», and «Купленные номера», the ABC column menu shows the same text as the cell, such as `7 (383)` and `7 (3012)`. The number beside a line is the count of rows whose cell has that text. Typing in the menu searches that text. Choosing a line keeps those rows. «Номер» is unchanged.

## v1.291.0 — Mask and client after the catalog commit

The migration `20261116020000_catalog_decorate_epoch` adds six counters on `numbering_catalog_state`. It does not rewrite catalog rows and does not scan the CDR journal. The counters start at 0, so this deploy does not fill masks again. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, do not start the new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A numbering load still writes the provider prices and the tariff split before it replaces that provider's rows. Mask, type, the mask price, premium, and the purchased client are empty in that replace. The same transaction increments that provider's epoch. After the commit, a background pass fills those cells for that provider only. On a long UIS list the empty cells can stay for several minutes. Numbers and prices are already on the screen. «Оператор связи» and «География» stay empty. A crash after the commit leaves the epoch ahead, and the next start finishes the pass. A file of masks and a file of tariffs still queue a full pass. A phone sync still queues the client only.

## v1.290.0 — Catalog sale, subscription, and mask cells

The migration `20261116010000_catalog_sale_columns` rebuilds `free_numbers` by name and renames `rtu_screen.purchase` to `sale`. Old `incomingPurchase` becomes `purchase`, old `incomingPeriod` becomes `subscription`, and the old mask `purchase` becomes `sale`. A drifted copy raises before the old table is dropped. `lock_timeout` is 15 seconds. The migration is label-free, so startup does not rescan the CDR journal. It does not fill mask or client cells and does not call a numbering source. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. If migrate stops on `lock_timeout`, an old process or vacuum still holds the database: do not start the new app. The schema change rolls back. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Свободные номера», «Покупка» is the provider one-time price and «Абонплата» is the provider subscription. They sit before «Маска». «Продажа» is the mask-catalog price. SipOut `free_list` `price` fills «Абонплата». The SipOut one-time cell stays empty. A bad price leaves that cell empty. On «Управление РТУ», the same mask price is «Продажа». On «Купленные номера», «Покупка» stays the mask-catalog price. Those two «Покупка» columns are different fields. The mask file header stays «Покупка».

Operator and geography on the two catalogs stay empty. This release does not read PSTN for them. A purchased «Клиент» comes from «Описание» on «Телефонные номера». The same digits win. A 7 and an 8 fill the cell only when both descriptions agree. The first start fills mask, type, sale or purchase, premium, and client in the background. Do not reload SipOut, Runexis, or UIS for that. A crash leaves the stamp at 0 and the next start tries again. A tariff file and a mask file queue the same full pass. A phone sync queues the client only.

## v1.289.0 — UIS purchased and free numbers

The migration `20261115140000_uis_source` adds the UIS key ciphertext and empty UIS lease and draft tables. It does not rewrite phone, tariff, CDR, PSTN, RTU screen, or catalog rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut and Runexis are unchanged.

«Загрузка нумерации» stores the fixed host `https://dataapi.uiscom.ru/v2.0` and the permanent client key. The key is not shown again. Saving does not call UIS. «Проверить доступ» reads one purchased page, one purchased prefix probe, then the same pair for free numbers. It does not write catalogs. «Синхронизация» rereads purchased numbers, then free numbers, and replaces every previous UIS row in both catalogs, including when a new list is shorter or empty. A list longer than 110000 numbers is split by prefix. No request uses an offset above 100000. A failed purchased list does not read free numbers. Both lists must succeed before either catalog is replaced. A number that is in both drafts stays purchased. Run «Проверить доступ» before «Загрузить». The stage log has no key or URL. An API key cannot start the stage.

## v1.288.0 — Runexis showcase one nested code

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, PSTN, RTU screen, and catalog rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. The Runexis timeout stays 30 seconds with one retry. SipOut is unchanged.

Runexis «Загрузить» still reads the partner list first, then the code directory, then the showcase one three-digit code at a time. The code is sent as `region_codes[0][0]`. `city_ids` is not sent. A showcase number that does not start with `7` and that code fails the page and publishes nothing. A walk that stages no free number does not publish either catalog. The unfiltered showcase is not called. «Проверить доступ» reads the first partner page, the code directory, and one showcase page of the first code, and applies the same code check. It does not write catalogs. Run «Проверить доступ» before «Загрузить». A failed page still leaves both catalogs. A JSON `message` from an HTTP 500 may be shown, at most 200 characters, and is dropped when it contains a URL or a secret word. The stage log has no password, token, or URL.

## v1.287.0 — Runexis showcase code parameter

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, PSTN, RTU screen, and catalog rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. The Runexis timeout stays 30 seconds with one retry. SipOut is unchanged.

Runexis «Загрузить» still reads the partner list first, then the code directory, then the showcase one three-digit code at a time. The code is sent as `region_codes[0]`. `city_ids[]` is still sent only when that directory row has an integer `city_id`. A showcase number that does not start with `7` and that code fails the page and publishes nothing. The unfiltered showcase is not called. «Проверить доступ» reads the first partner page, the code directory, and one showcase page of the first code, and applies the same code check. It does not write catalogs. Run «Проверить доступ» before «Загрузить». A failed page still leaves both catalogs. The stage log has no password, token, or URL.

## v1.286.0 — Runexis showcase by code

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, PSTN, RTU screen, and catalog rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. The Runexis timeout stays 30 seconds with one retry. SipOut is unchanged.

Runexis «Загрузить» still reads the partner list first. A failed partner list does not open the free-number read. After that list, one `GET /api/v1/regions/codes` loads the code directory. Each three-digit code is then one showcase request: `page`, `limit=30`, and `region_codes[0][]` equal to that code. `city_ids[]` is sent only when the same directory row has an integer `city_id`. `class_id`, `phone_number`, and `number_status_id` are not sent. The unfiltered showcase is not called. An empty directory or a code that is not three digits publishes nothing. Each code is complete only when its own `meta.total` is reached. The same number in a later code stays one draft row. The same number twice on one page fails that page. Both catalogs are replaced in one transaction only after every code succeeds. The screen shows «Витрина, принято N» while free numbers are read. The stage log names the code and is synced at the end of a code and on failure. It has no password, token, or URL. «Проверить доступ» reads the first partner page, the code directory, and one showcase page of the first code. A page that cannot be parsed is not access.

## v1.285.0 — Purchased numbers before free numbers

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, PSTN, RTU screen, and catalog rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. The Runexis timeout stays 30 seconds with one retry.

SipOut «Загрузить» reads `connected_list` first. `get_cities` and `free_list` start only after that list is complete. A failed purchased list does not read cities or free numbers. Runexis «Загрузить» reads every partner page, then every showcase page. A failed partner list does not open the showcase. «Проверить доступ» reads the first partner page, then the first showcase page. Both lists must still succeed before either catalog is replaced. A number that is in both drafts stays purchased.

## v1.284.0 — Runexis free and purchased numbers

The migration `20261115120000_runexis_catalogs` adds the current list and the purchased count on the Runexis lease, and adds the catalog and the two free-number prices on the draft. It does not rewrite phone, tariff, CDR, PSTN, RTU screen, or catalog rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut is unchanged.

«Проверить доступ» logs in and reads the first page of the showcase and the first page of the partner list. A page that cannot be parsed is not access. It does not write catalogs and does not rewrite the stage log. «Загрузить» confirms that both catalogs are reread and that every previous Runexis row in both is deleted, including when a new list is shorter or empty. Cancel, close, and Enter do not send. The walk reads every showcase page of 30, then every partner page of 30. A number is stored as 11 digits starting with 7. A free number may fill «Покупка (входящая)» and «Абонплата (входящая)». A bad price leaves that cell empty. A partner row is purchased only when its status is present and is not `free`. A missing status fails the page. Category and class are not stored. A number that is in both drafts stays purchased. Both lists must succeed before either catalog is replaced. A complete empty list replaces that Runexis slice. A 401 refreshes once and repeats that read once. A 403 does not refresh. The stage log names the list, the page, the HTTP status, the attempts, and the duration. It has no password, token, or URL.

## v1.283.0 — Runexis failure status

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, PSTN, RTU screen, and catalog rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut is unchanged. The Runexis timeout stays 30 seconds with one retry.

A Runexis login, access check, or showcase page that fails now shows the HTTP status, the attempt count, and the duration. Status 0 means no HTTP response. The stage log writes the same three numbers for a failed showcase page. The exception text, the URL, the token, and the body stay out of the log and the screen. A body that breaks after the headers is retried once and does not publish. The catalog replace is unchanged.

## v1.282.0 — Runexis free numbers

The migration `20261114150000_runexis_free` adds the Runexis email and password ciphertext on `app_settings`, plus empty `runexis_sync_state` and `runexis_sync_stage`. It does not rewrite phone, tariff, CDR, PSTN, RTU screen, or catalog rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged. SipOut reads and catalogs stay as in v1.281.0.

«Загрузка нумерации» stores the Runexis host `https://didapi.runexis.ru`, the email, and the password. The password is ciphertext at rest and is not shown again. An empty password field leaves the stored password. Saving confirms the host and the email and does not call Runexis. «Проверить доступ» is one login and one showcase page. It does not write catalogs and does not rewrite the stage log. «Синхронизация» has a separate Runexis stage. «Загрузить» confirms that only free numbers are reread and that every previous Runexis row in free numbers is replaced, including when the new list is shorter or empty. Cancel, close, and Enter do not send. The walk reads every unfiltered showcase page of 30 until the accepted count equals `meta.total`. A complete empty list replaces the Runexis free numbers. A short page, a changed total, a duplicate, a cancel, or a lost lease leaves the catalog. Purchased Runexis numbers are not read and are not written. The stage log is `runexis.txt`. The next run of that stage overwrites it. The log has no password, token, or URL. An API key cannot call these routes.

## v1.281.0 — Numbering sources stay separate processes

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, PSTN, RTU screen, and catalog rows are not rewritten. Parser version stays 9. Syslog cards are not deleted. The Parking byte cursor does not move. Nothing is written to the switch. RTU activation is unchanged.

SipOut reads, the stage, and both catalogs behave as in v1.280.0. The walk, the access check, and the key save still share one in-memory holder. The lease row stays `id = 1`. A publish still replaces only `provider` `SipOut`. The next numbering source is not called and is not stored in the SipOut lease or draft.

## v1.280.0 — One SipOut numbering stage

The migration `20261114053000_sipout_source_stage` drops the unused free and purchased origin columns, stores both catalog counts on the SipOut lease, and adds tariff cells on the draft. It does not rewrite phone, tariff, CDR, PSTN, RTU screen, or catalog rows. `20261114040000_sipout_sync` and this migration are label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Загрузка нумерации» stores the SipOut host `https://lk.sipout.net` and the API key. The key is ciphertext at rest and is not returned. An empty key field leaves the stored key. Saving confirms the host and whether the key changes, and does not call SipOut. «Проверить доступ» is one `get_cities`. It does not write catalogs and does not rewrite the stage log. «Синхронизация» has one SipOut stage. «Загрузить» confirms that both lists will be reread and that every previous SipOut row in both tables will be deleted, including when the new list is shorter or empty. Cancel, close, and Enter do not send. The walk reads cities, then `free_list` for each city, then one `connected_list`. A complete empty list replaces that SipOut slice. A failed page, a cancel, a lost lease, or zero cities leaves both catalogs. The next run reads every city again. «ABC», «Номер», «Город», and «Регион» are filled before the catalog locks, with the same split as «Управление РТУ». The stage log is `sipout.txt`. The next run of that stage overwrites it. The log has no key, query, or URL. An API key cannot call these routes. DID is unchanged.

## v1.279.0 — SipOut numbering sync

The migration `20261114040000_sipout_sync` adds `e164` on `free_numbers` and `purchased_numbers`, `sipoutApiKeyCiphertext` on `app_settings`, and the SipOut lease tables. Existing catalog rows keep an empty `e164`. It does not rewrite phone, tariff, CDR, PSTN, or RTU screen rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Синхронизация» is `/numbering-sync`, directly above «Загрузка нумерации», with `settings:write`. The host is `https://lk.sipout.net` and is not editable. The API key is ciphertext at rest and is not returned. An empty key field leaves the stored key. Saving does not call SipOut. «Проверить доступ» is one `get_cities` and does not write catalogs. «Свободные номера» reads `free_list` once per city from that list. «Купленные номера» is one `connected_list`. A list is kept only when `cnt` equals `list.length`. A bad `did`, a bad city id, or a failed page leaves the previous SipOut rows. The replace is one transaction and touches only `provider` `SipOut`. `e164` stores the national digits. «ABC», «Номер», «Город», and «Регион» are filled with the same tariff split as «Управление РТУ». A later tariff file recomputes those four cells and does not call SipOut. The screen shows «ABC» as `7 (495)`. Search uses the national digits. An API key cannot call these routes. «Загрузка нумерации» is unchanged and still does not call its origins.

## v1.278.0 — Purchased numbers and numbering-source access

The migration `20261114020000_purchased_numbers` creates empty `purchased_numbers` and four nullable columns on `app_settings`. It does not rewrite phone, tariff, CDR, PSTN, RTU screen, or free-number rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Купленные номера» is `/purchased-numbers`, directly after «Свободные номера», with `phones:read`. The table is empty. The columns are «Провайдер», «ABC», «Номер», «Категория», «Город», «Регион», «Клиент», «Маска», «Тип», «Покупка», «Премиум», «Оператор связи», and «География». «Покупка» and «Премиум» sit on the right and group a whole number with a space. A fraction and other text stay as stored. «Клиент» stays as stored. Search looks for a substring of «Номер». The XLSX exports the filtered set. This page does not read DID.

«Загрузка нумерации» is `/numbering-load`, directly after «Ресурс нумерации». It is visible with `settings:write`. Each of «Свободные номера» and «Купленные номера» stores an http(s) origin and an optional API token. The token is ciphertext at rest and is not returned. An empty token field leaves the stored token. A path, a query, a hash, or userinfo is rejected. Saving does not call the origin. Settings → DID is unchanged.

## v1.277.0 — Local free-number catalog

The migration creates empty `free_numbers`. It does not rewrite phone, tariff, CDR, PSTN, or RTU screen rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Свободные номера» reads that table. The table is empty. The columns are «Провайдер», «ABC», «Номер», «Категория», «Город», «Регион», «Маска», «Тип», «Покупка (входящая)», «Абонплата (входящая)», «Покупка», «Премиум», «Оператор связи», and «География». «Покупка (входящая)», «Абонплата (входящая)», «Покупка», and «Премиум» sit on the right. A whole number is grouped with a space every three digits. A fraction stays, and text that is not a number stays. The stored value stays the filter token. Search looks for a substring of «Номер». DID stays GET-only. The remaining path is `/numbers/purchased`. Settings → DID reads one row of that catalog and does not count free numbers. A missing DID token does not block this page.

## v1.276.0 — Equal marking statistic network columns

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Статистика маркировки» gives «МТС», «Мегафон», «Билайн», «Т2», and «Внешние сети» one width: the measured width of the phrase «Внешние сети», including the cell padding. «Итого» stays 88 pixels. «Клиент» and «Количество номеров» stay as they are. The column paints and the sort are unchanged.

## v1.275.0 — Painted marking statistic columns

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Статистика маркировки» paints «МТС» red, «Мегафон» green, «Билайн» yellow, and «Т2» gray. The header and the counts use the same light shade as a «Звонки в ОПРС» row of that operator. «Клиент», «Количество номеров», «Внешние сети», «Итого», and the empty row stay unpainted. A zero stays painted with its column. The active sort on a painted header is a darker blue. «Внешние сети» and «Итого» keep the previous blue. Row colors on «Звонки в ОПРС» stay as they are.

## v1.274.0 — OPRS menus and marking statistics

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Звонки в ОПРС» keeps the values already shown in an open column menu while the next list is read. A newer import snapshot does not rebuild that menu. Those counts can lag until the menu is closed or the search has to ask the server. When the server returned every group, further typing filters that list on the page. The date, duration, and «(пусто)» rules stay the same, and `%` and `_` stay letters. A list that was cut at 200 still asks the server, and only the latest text is sent. At most two of those OPRS reads run at once. Other screens keep their own search rules. Their menus also keep the loaded values and send only the latest text.

The switch on «Маркировка и МАВ» reads «Статистика маркировки». «Итого» sorts descending, then by client, and a second click does not reverse the order. «Количество номеров» is as wide as its header. «МТС», «Мегафон», «Билайн», and «Т2» share the width of the phrase «Внешние сети». The «Внешние сети» column stays 132 pixels wide and «Итого» stays 88.

## v1.273.0 — Marking statistics after a finished month delete

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

After a month delete has already recorded success, «Статистика Маркировки» opens the current month even when the in-process hold is still set because the continuation flag could not be cleared. That month is left out of the month list and is not scanned. While the delete has not recorded success, a request for the held month still answers «Идёт удаление месяца.» and does not scan CDR. A request for another month that still has calls is unchanged, except the finished month is left out of its list. Import of the held month stays skipped.

## v1.272.0 — Month delete drops marking statistics

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

Deleting a month in Settings removes that month's «Статистика Маркировки» with the CDR rows. The counts are not a stored table: they are the month's OPRS calls, and «МАВ» on a call is read from the catalog when the call is shown. The catalog of number labels stays. While that month is queued or held, including after a committed batch and across a restart that continues the delete, a request for it answers «Идёт удаление месяца.» and does not scan CDR. A request for a month that no longer has CDR rows opens the current month and does not put the deleted month back in the list. An open statistics table clears its numbers on that answer and reads again when the tab becomes visible.

## v1.271.0 — Marking statistics and external networks

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Звонки в ОПРС» writes «Внешние сети» in «Сеть» when the row is not blocked, the registry color map is complete, and the operator is not one of the four colors. A blocked row stays black, and «Сеть», «Маркировка», and «МАВ» stay empty. An empty or truncated color map leaves «Сеть» empty. Row colors do not change. The column filter and the XLSX file use that same text.

«Маркировка и МАВ» opens on «Статистика Маркировки». The switch is at the right of the filter row and starts on. The month control lists calendar months, without call counts, and starts on the current month. The columns are «Клиент», «Количество номеров», «МТС», «Мегафон», «Билайн», «Т2», «Внешние сети», and «Итого». «Количество номеров» is how many of that client's numbers are on the marking screen. A network column counts that client's OPRS positions for the month whose «Сеть» is that value. «Итого» is the sum of the five counts, is bold, and is not a sort key. The five network headers sort descending, then by client, and a second click does not reverse the order. A blocked call is omitted. A call whose A-number is not on the marking screen stays on «Звонки в ОПРС» and is not in this table. The sum of «Итого» is not the OPRS row count. An incomplete color map, or a blocked-number catalog that cannot be read, does not build the table. An unpublished RTU screen shows the preparing sentence and does not scan CDR.

Turning the switch off shows the marking list. «Телефонный номер» filters that list and the column menus, and the match is highlighted in «Номер». «Номер» is bold. «Сбросить фильтры» clears the search and the column filters. Export stays the whole catalog. An API key cannot call the page.

## v1.270.0 — OPRS column search

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Звонки в ОПРС» also paints red for the current registry name of INN 7705017253, and green for 7740000020. Red still includes 7740000076. Green still includes 7812014560 and 7701725181. Yellow and gray INNs are unchanged. A name shared by two colors, or a truncated registry list, still does not paint.

A row whose «ОПРС (Реестр Минцифры)» is exactly «Нет в реестре МинЦифры» is absent from the table, the column menus, the count, and the XLSX file. An empty operator stays. A saved link that filters only that label shows an empty list. That label is no longer a BDPN button because the row is not shown. Any other non-empty operator cell stays a button.

Every column header has the same search menu. «Время» still sorts by the full timestamp with its own button. Other traffic screens are unchanged. A filter matches any chosen value in that column and every chosen column at once. The open menu still lists the other values. «Сеть», «Маркировка», «МАВ», and the Calltrace columns match the text in the cell. A blocked number stays black, is not in a colored network, and has empty marking and MAV. Calltrace search is the id on the screen, or «открыть» when the id is empty. The XLSX cell remains the URL.

## v1.269.1 — OPRS tone log typecheck

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. The v1.269.0 image was not published. Behavior is the v1.269.0 section below.

## v1.269.0 — OPRS network and marking cells

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Звонки в ОПРС» drops «География». «Сеть» sits between «Переадресация» and «ОПРС (Реестр Минцифры)». A row is green for the current registry name of INN 7812014560 or 7701725181, red for 7740000076, yellow for 7713076301 or 9725152215, and gray for 7743895280, 7707049388, 9705121882, 7727443720, 9722028932, 6163225548, 7451318173, 7727842771, 7709362765, 7727752084, 6670019135, 7721634013, 3808084952, or 9710027740. A name shared by two colors stays uncolored. «Сеть» is «Мегафон», «МТС», «Билайн», or «Т2» for that color, including when the registry company is not that brand. «Маркировка» and «МАВ» are the matching cells from «Маркировка и МАВ» for the exact «А-номер» while that number is on the marking screen. A blocked row stays black and those three cells stay empty. A failed call still paints from «Секунды» to the right black with white text. The XLSX file uses this column order, writes the same three texts, and has no fill. Other traffic screens are unchanged.

## v1.268.0 — OPRS seconds and a BDPN check

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Звонки в ОПРС» shows «Секунды» between «МАВ» and «Инициирующее устройство». The XLSX file uses the same order and still has no fill. When «Статус» is «Неуспешный», cells from «Секунды» to the right are black with white text. «Маркировка» and «МАВ» stay on the row color.

A non-empty «ОПРС (Реестр Минцифры)» cell is a button, including «Нет в реестре МинЦифры». It checks that row's «В-номер» on the public BDPN form. The dialog shows the ten-digit number, operator, territory, and INN, or that BDPN has no record. Closing the dialog stops the check. An empty cell stays text. A blocked row keeps white text on that button. An API key cannot call the check. The number is not written to the audit log.

## v1.267.0 — OPRS colors and marking supplier

The migrator adds `marking_rows.supplier` and rebuilds `rtu_screen_on_switch_idx` so the index includes `supplier`. The copy comes from the same RTU card the marking list uses for the client. A number outside that set keeps an empty supplier. Phone, tariff, CDR, and PSTN rows are not rewritten. `20261113170000_marking_working_set` and this migration are label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser.

«Звонки в ОПРС» no longer shows «Сторона B», «Минуты», or «Стоимость». The empty column is «МАВ». Only the «Неуспешный» checkbox remains. A row is green when «ОПРС (Реестр Минцифры)» is the current registry name for INN 7812014560, red for 7740000076, yellow for 7713076301, and gray for 7743895280. A missing name, «Нет в реестре», or a name shared by two of those INNs stays uncolored. A blocked number stays black with white text on the whole row. When «Статус» is «Неуспешный», cells from «Маркировка» to the right are black with white text. The XLSX file has these columns and no fill. Other traffic screens are unchanged.

«Маркировка и МАВ» shows «Поставщик» after «Клиент». The cell is the supplier on that number's RTU card. An empty supplier on the card stays empty. Import requires «Поставщик» immediately after «Клиент». The cell is checked and not stored. An old file is rejected and the eight labels stay unchanged. Export writes the screen supplier. Nothing is written to the switch. RTU activation is unchanged.

## v1.266.0 — Marking numbers from RTU

The migrator drops the unique key on `marking_rows.sortIndex` and adds `rtu_screen_on_switch_idx` for numbers that are on the switch. It does not rewrite phone, tariff, CDR, or PSTN rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser.

«Маркировка и МАВ» lists the published «Управление РТУ» numbers that are on the switch, except where «Оператор связи» is «Нет в реестре МинЦифры». An empty operator stays. «Статус» «Нет в РТУ» stays out. «Номер» is the full screen number. «Клиент» is the screen description. The eight marking and MAV cells stay on the phone. A number that leaves the set disappears from the table and keeps its labels. Export downloads that whole set, and a filtered view does not change the file. Import writes those eight cells only when every phone in the file is in the set and every phone in the set is in the file. A missing phone, an unknown phone, a bad file, or a lock timeout leaves the labels unchanged. Nothing is written to the switch. RTU activation is unchanged.

## v1.265.0 — OPRS calls

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Звонки в ОПРС» sits in the CDR group, directly under «Текущие звонки», at `/oprs`, with `phones:read`. The table is outgoing calls whose tariff direction is «Мобильные РФ», excluding the terminating device `Service_Parking`. «ОПРС (Реестр Минцифры)» is the stored B-number operator, and «География» is the stored B-number territory. «Маркировка» and «Метка МАВ» stay empty. The open list is one `importedAt` snapshot, walked by keyset. A later import appears after that import finishes. «Экспорт XLSX» downloads that same open snapshot. «Телефонный трафик» is unchanged.

## v1.264.0 — Marking and MAV catalog

The migrator creates `marking_rows` and `marking_import_state`. It does not rewrite phone, tariff, CDR, PSTN, or RTU screen rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser.

«Маркировка и МАВ» sits in the top group, directly under «Управление РТУ», at `/marking`, with `phones:read`. The table columns follow the XLSX: «Клиент», «Номер», the four operator marking columns, and the four MAV columns. The snapshot is empty until an XLSX is imported. An import replaces every row. A bad file, an empty file, a repeated number, or a failed write leaves the previous snapshot. Export downloads the whole snapshot, and a filtered view does not change that file. The catalog is not used by the RTU screen. Nothing is written to the switch. RTU activation is unchanged.

## v1.263.0 — Hide category, supplier, and source while RTU masks are on

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Управление РТУ» keeps the «Маски и типы» switch at the right of the search row. It starts on. While it is on, the table hides «Категория», «Поставщик», and «Источник». Turning it off hides «Маска», «Тип», «Покупка», and «Премиум» and shows those three columns again. The list, the filters, and the XLSX file stay complete. A filter on a hidden column stays, and its chip still removes it. «Сбросить фильтры» does not change the switch.

## v1.262.0 — Hide mask columns on RTU management

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Управление РТУ» has a «Маски и типы» switch at the right of the search row. It starts on. Turning it off hides «Маска», «Тип», «Покупка», and «Премиум». The list, the filters, and the XLSX file stay complete. A filter on a hidden column stays, and its chip still removes it. «Сбросить фильтры» does not change the switch.

## v1.261.0 — Grouped purchase and premium, hyphen in a mask

The migrator replaces `rtu_mask_fits`. It does not rewrite phone, tariff, CDR, PSTN, or screen rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser.

«Покупка» and «Премиум» on «Маски и типы», «Управление РТУ», and «Свободные номера» sit on the right. A whole number is shown with a space every three digits, so 200000 is «200 000» and 1500000 is «1 500 000». A fraction stays, and text that is not a number stays. The stored value and the mask file stay as imported. The RTU workbook uses the same grouped text.

A mask may contain `-`. The sign stays on the screen and is not part of the length. `00-000` with length 5 matches a five-digit number the same way as `00000`. A mask already loaded is unchanged until the next import, and that import rebuilds the RTU screen. Nothing is written to the switch. RTU activation is unchanged.

## v1.260.0 — RTU screen stores mask, type, purchase, and premium

The migrator adds `mask`, `maskType`, `purchase`, and `premium` on `rtu_screen`, `maskGeneration` on `rtu_screen_state`, and `generation` on `number_mask_import_state`. When a mask file is already loaded it sets that generation to 1, so the first start rebuilds the screen once. It does not rewrite phone, tariff, CDR, or PSTN rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser.

«Управление РТУ» shows «Маска», «Тип», «Покупка», and «Премиум» after «Канальность». The screen build writes them from the mask catalog and the number already split by the numbering length. «Мобильные РФ» is category «Мобильный». «Бесплатный вызов» is «Бесплатный вызов». A city name is «Городской». A number without one local length of 5, 6, or 7 stays blank in all four cells. A new mask file rebuilds the screen after the import returns. Nothing is written to the switch. RTU activation is unchanged.

## v1.259.0 — Mask columns put purchase before premium

The migrator recreates `number_masks` and copies every row. `purchase` sits before `premium`. It does not rewrite phone, tariff, CDR, or PSTN rows and does not touch `number_mask_import_state`. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Stop the old app, let migrate finish, then start one new app. Refresh the browser.

«Маски и типы» shows «Покупка» and then «Премиум» after «Тип». Import and export use that same header order. A file with the old order is rejected and the stored snapshot stays. A successful import still replaces every mask row. Nothing is written to the switch. RTU activation is unchanged.

## v1.258.0 — A 50M line on the second Zabbix graph

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

The second Zabbix graph on «Телефонный трафик» draws a red horizontal line at 50M. The scale stays at least that high, so the line does not stick to the top when traffic is lower. The first Zabbix graph is unchanged. Nothing is sent to Zabbix.

## v1.257.0 — Leave the newest phone minutes unshaded

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Телефонный трафик» the last two minutes of the day chart and of the two-hour chart are not shaded red. A CDR file can still arrive for them, so a zero there is not silence. Older zero minutes stay red. The blue provisional hour is unchanged. Zabbix graphs and the other traffic views are unchanged.

## v1.256.0 — Zero minutes on the phone-traffic charts

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

On «Телефонный трафик» a minute that is already in the series and whose value is zero is shaded red, on the day chart, the two-hour chart, and both Zabbix graphs. A Zabbix minute is shaded when every drawn line is zero or empty. A positive value stays unshaded. Minutes that have not started stay unshaded. The other traffic views still treat zero as a value.

## v1.255.0 — Red gaps on the home charts

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

A home chart paints a minute red only when that minute is already in the series and every line has no value. A zero stays a value. Minutes that have not started, including the rest of the UTC day, stay unshaded. Phone concurrency and error counts have a number in every minute of the series, so those charts gain no red band. Antifraud delay and Zabbix shade a minute only when all of their drawn lines are empty there.

## v1.254.0 — Dashboard headings for the two Zabbix graphs

The migrator adds `zabbixGraph1Title` and `zabbixGraph2Title` on `app_settings`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser. There is no new environment variable.

«Настройки» can give each Zabbix graph a heading for the home page. The host and the Zabbix graph name still select the graph. An empty heading keeps that Zabbix name on the chart. The heading is not sent to Zabbix. Nothing is written to the switch. RTU activation is unchanged.

## v1.253.0 — Zabbix graphs and a plain VATS number table

The migrator adds `zabbixApiUrl`, `zabbixUser`, `zabbixPasswordCiphertext`, `zabbixGraph1Host`, `zabbixGraph1Name`, `zabbixGraph2Host`, and `zabbixGraph2Name` on `app_settings`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser. There is no new environment variable.

«Настройки» gains «Zabbix»: an https address, a login, a password, and two graphs. Each graph is a host and an exact graph name. The password is stored encrypted and is not returned. «Проверить доступ» logs in once and reads the saved graphs. It does not change Zabbix. The account must be Zabbix 6.0 or newer, without MFA, and the certificate must be publicly trusted.

On the home page, «Телефонный трафик» draws those two graphs under the call charts. Each one is the last 120 minutes, the same window as the lower call chart, in UTC. Other traffic views do not call Zabbix. A missing setting hides the block. A failed read does not become a line of zeros.

«Номера ВАТС» is a plain table. The number and the domain are text. «Домены ВАТС» still opens a summary, and a number in that summary still opens the number card. Nothing is written to the switch. RTU activation is unchanged.

## v1.252.0 — Domain cabinet link and recording period names

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. The app stores nothing and sends no `PUT`. RTU activation is unchanged.

On «Домены ВАТС» an administrator's domain name opens that domain's cabinet in a new tab. The click asks the platform for a login link, and the platform opens the cabinet session on its side. The link is not stored. An operator still sees the name as text. A row click still opens the summary. «Запись разговоров» shows the cabinet period name. The stored day count is unchanged.

## v1.251.0 — Speech minutes and the domain number list

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Речевая аналитика» shows «—» when the stored minutes are zero. A positive count keeps the Russian word, so 46 is «46 минут» and 1052 is «1 052 минуты». The number list in the domain summary scrolls with the panel.

## v1.250.0 — VATS domain summary

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Домены ВАТС» adds «Номера», «Запись разговоров», and «Речевая аналитика». A row opens a summary from the stored snapshot. The domain card page stays for a direct link. The walk reads `GET /domains/{domain}/stat` after the card and stores only the recording days and the speech minutes for this month. A forbidden or missing statistics reply keeps the previous two numbers and still publishes the domains. The only platform write is still one domain field, «Клиент» or «Язык», after «Изменить».

## v1.249.0 — VATS tables read the whole platform

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Stop the old app before the new one starts, then recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Домены ВАТС» shows «Домен», «Клиент», «Абоненты», «Диал-план», and «Блокировка». «Номера ВАТС» shows «Номер», «Домен», «FMC», and «Шлюзы». Gateways are names. The app reads the platform one request at a time, every 120 seconds after the previous pass, and keeps the last good snapshot. There is no «Обновить» button. A failed read leaves a notice on the section and does not replace that snapshot.

## v1.248.0 — VATS list pages render

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Recreate only the `app` container. Refresh the browser. Nothing is written to the switch. RTU activation is unchanged.

«Домены ВАТС» and «Номера ВАТС» render again. The list link is a path prefix, `/vats/domains` or `/vats/telnums`, plus one encoded name. The platform write is still one domain field, «Клиент» or «Язык», after «Изменить».

## v1.247.0 — Cloud PBX reads and two domain fields

The migrator adds `vatsBossBaseUrl`, `vatsBossLogin`, and `vatsBossPasswordCiphertext` on `app_settings`, and creates `vats_name_lists`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

«Облачная АТС» sits below SMG and above «Детализация». The items are «Домены ВАТС» (`/vats`), «Номера ВАТС» (`/vats/telnums`), and «Настройки ВАТС» (`/vats/settings`). «Сотрудники» is not in the menu. An operator can read. Only an administrator can save the host and change «Клиент» or «Язык». The only platform write is one `PUT` whose body is exactly `{client}` or `{language}`. The screen shows the domain, the field, the old value, and the new value, and the button «Изменить» sends it. Cancel and Enter do not. A following read must show that one field changed and the rest unchanged. There is no second write. Delete, create, freeze, allocate, number changes, and session links are not in this release. Lists are names only. Opening one domain or one number reads that one card. An empty or cut-off list does not wipe a stored list. Nothing else is written to the switch. RTU activation is unchanged.

## v1.246.0 — Column filters on masks and tariffs

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. Refresh the browser. Nothing is written to the switch.

«Маски и типы» and «Тарификация» filter every column the same way as «Регистрации». Choosing a value or searching inside a menu asks the server, and the server reads the whole snapshot before it returns a page of 100. The footer counts the filtered rows. «Строк: N» stays the size of the imported file. Export still downloads that whole file. In «Маска» the characters sit on the right edge. An ABC that starts with 7 still shows 11, and the price filter uses the two-decimal text on the screen.

## v1.245.0 — Number masks and XLSX import or export on both catalogs

The migrator creates `number_masks` and `number_mask_import_state`. The migration is label-free, so startup does not rescan the CDR journal. It does not rewrite phone, tariff, CDR, or PSTN rows and does not replace the rater. Do not stop `smg-syslog`. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

«Маски и типы» is a new block immediately above «Настройки», at `/masks`, with `phones:read`. «Тарификация» moves into that same block and stays first after the masks item. «Настройки», «Исключения», «Задачи», and «Аудит» stay where they were. The mask table columns are «Разрядность», «Категория», «ABC», «Маска», «Тип», «Премиум», and «Покупка». The snapshot is empty until an XLSX is imported. An import replaces every mask row. A bad file leaves the previous snapshot. The catalog is not used to rate calls.

On «Маски и типы» and «Тарификация» the left button is «Импорт XLSX» and the right button is the amber «Экспорт XLSX». Export reads the whole snapshot and does not change it. A mask and an ABC are text, so a leading zero survives a later import. A tariff price keeps its stored decimals. An ABC that starts with 7 still shows 11 on the tariff screen and exports an empty «Разрядность» cell. Nothing is written to the switch.

## v1.244.0 — Upload limit stays on the middleware body clone

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. Refresh the browser. Nothing is written to the switch.

Supplier upload, tariff upload, and the RTU XLSX import still pass through middleware. The clone limit stays `proxyClientMaxBodySize` at `200mb`. Each of those routes still rejects a file above 20 MiB. Do not lower `200mb`. The deploy note no longer tells an operator to re-upload a CSV to `/api/enrich`. Registrations still have no manual poll button. The poll checkbox does not wait on SSH.

## v1.243.0 — RTU management reads a published screen

The migrator creates `rtu_screen`, `rtu_screen_state`, and the `pg_trgm` extension. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

The first open of «Управление РТУ» can say «Каталог готовится» until the screen snapshot is published. Search, filters, and scrolling then read that snapshot. «Без регистрации», «Оператор связи», and «География» stay live. City, region, ABC, and the local number are stored on the snapshot and recomputed from the tariff when it is rebuilt. A rebuild follows a phone sync, a tariff upload, a supplier upload, or a DID snapshot whose content changed. Scrolling does not rebuild it.

Activation is still one `updateRowset` on «Оборудование», then `phones.sync`. The screen publish is attempted before that sync returns. Supplier upload stays `POST /api/phones/suppliers` and patches the published screen in the same transaction. Nothing else is written to the switch.

## v1.242.0 — RTU management replaces number geography

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. Refresh the browser. Nothing is written to the switch except the existing equipment activation.

«Управление РТУ» is the first primary item, at `/rtu`, with `phones:read`. «Регистрации» follows it. «География номеров» and `/number-geography` are gone. That address is not redirected. An open old tab gets a missing page until the browser loads `/rtu`.

The screen keeps the phone search, the three checkboxes, «Загрузить поставщиков», and «Экспорт XLSX». «Телефонный номер» is gone from the table and from the workbook. The other columns keep their order, and «Статус» stays last. The search still matches the full number and marks the hit in «ABC» and «Номер». The status dialog still shows that full number. The workbook sheet is «Управление РТУ». A new export is not a supplier file, because it no longer has the header «Телефонный номер». The four-column supplier file and an older export that still has that header still load through `POST /api/phones/suppliers`.

The list, facets, export, PSTN fill, and activation are `/api/rtu`, `/api/rtu/facets`, `/api/rtu/export`, `/api/rtu/pstn-fill`, and `/api/rtu/activation`. The old API paths are absent. Activation is still one `updateRowset` on «Оборудование» for a session with `phones:activate`. An API key cannot send it. Settings labels name «Управление РТУ». The stored refresh fields stay `numberGeographyRefreshEnabled` and `numberGeographyRefreshIntervalSec`.

## v1.241.0 — Geography shows country code 7 as «7 (code)» and marks the phone search there

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. Refresh the browser. Nothing is written to the switch.

On «География номеров», a country-code 7 ABC is shown as `7 (39155)` when the stored code is `739155`, and as `7 (903)` when the mobile DEF code is `903`. Exactly one leading 7 moves outside the parentheses. A code of only `7` stays `7`. An incomplete mobile tariff that is still `79` shows `7 (9)`. Kazakhstan `77` shows `7 (7)`. A code that does not rebuild the phone stays as stored, including an 8-prefix and any other country. The ABC filter and its chips still list the stored code. The workbook writes the same ABC text as the screen.

The phone search still matches «Телефонный номер». The yellow mark moves onto the matching digits in «ABC» and «Номер». A query that crosses the boundary is marked in both cells. The space and the parentheses are not marked. «Телефонный номер» is no longer marked. A row whose ABC and local number do not rebuild the phone keeps both cells unmarked.

## v1.240.0 — Geography separates missing operators, unregistered numbers, and manual DID source

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. Refresh the browser. Nothing is written to the switch.

On «Телефонные номера», endpoint tables lead with «Категория» and then «Поставщик». The other columns keep their order. «Статус» stays last. Gateways are unchanged. The phones workbook stays on the RTU template.

On «География номеров», a number with no operator is blue. An empty «Категория» or «Поставщик» stays the lighter blue it already had. A number that is Unregistered in the registration table uses the same light red fill as «Регистрации» and «Телефонные номера». A blocked row stays black and wins over that red. A «Нет в РТУ» row stays bright red. A lookup that is still running does not turn the row blue. The geography workbook uses the same order.

The toolbar checkboxes are «Без регистрации», «Блокировка», and «Нет в РТУ». Each count is the whole list. The three filters combine. «Источник» shows «Вручную» where the DID provider was Finenumbers. Free numbers still show Finenumbers.

## v1.239.0 — Geography shows the DID provider as «Источник»

The migrator creates `geography_did_sources` and `geography_did_state`. It does not rewrite phone, tariff, CDR, or PSTN rows and does not replace the rater or `geography_digit_split`. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

«География номеров» shows «Источник» after «Поставщик». The cell is the DID «Провайдер» of the same full number. The purchased page stays gone. DID is still read with GET only. The new path is `/numbers/purchased`, using the URL and token already saved in Settings. A number that is only in that catalog is added with status «Нет в РТУ» and a bright red row. Its city, region, ABC, local number, operator, and geography are filled the same way as an RTU row. Its category, supplier, client, capacity, and title stay empty. The row cannot change the switch. A failed or partial DID read keeps the previous snapshot. Nothing else is written to the switch.

## v1.238.0 — Geography shows the mobile DEF code without the country digit

The migrator replaces `geography_digit_split`. It does not replace `cdr_tariff_direction`, `cdr_tariff_abc`, the rater, or the CDR trigger, and it does not rewrite stored rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

On «География номеров», a number matched by tariff ABC `79` with numbering `7` shows the three digits after the leading 7 in «ABC» and the last seven digits in «Номер». `79039039900` shows `903` and `9039900`. The full phone stays in «Телефонный номер». An empty numbering cell still shows `79` and the remainder. Two numbering values do not pick a winner. City codes stay as they were: `7495` stays `7495`, and `74232` still becomes `7423`. Kazakhstan `77` is not treated as a Russian mobile prefix. No new tariff upload is required when numbering `7` is already stored on the `79` row. The ABC filter for those rows then lists the `9xx` codes. Rating still uses tariff ABC `79`. Nothing is written to the switch.

## v1.237.0 — Tariff file gains «Регион», geography trims ABC by «Нумерация»

The migrator adds nullable `region` on `tariff_rates` and creates `cdr_tariff_geo` and `geography_digit_split`. It does not replace `cdr_tariff_direction`, `cdr_tariff_abc`, the rater, or the CDR trigger, and it does not rewrite stored rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Phone, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

«Тарификация» shows «Регион» between «Направления» and «ABC». The XLSX needs six headers: «Направления», «Регион», «ABC», «Разрядность», «Нумерация», «Цена». A five-column file does not replace the snapshot. An empty region stays empty. A filled cell is text up to 200 characters. The column is not used to rate calls.

On «География номеров», «Регион» sits between «Город» and «ABC» and comes from the matched tariff row. The match is still the longest tariff ABC. «Нумерация» of that row then shortens the screen ABC when exactly one value says trailing digits of that ABC already belong to «Номер». Several values, zero, or an empty cell leave the tariff ABC as it is. A numbering list already loaded by v1.236.0 starts trimming as soon as this app is up. Region stays empty until a six-column file is uploaded. The geography workbook gains «Регион». «Загрузить поставщиков» still reads «Телефонный номер». Nothing is written to the switch.

## v1.236.0 — Tariff file gains «Нумерация», geography ABC and local number are bold

The migrator adds nullable `numbering` on `tariff_rates`. It does not replace `cdr_tariff_direction`, the rater, or the CDR trigger, and it does not rewrite stored rows. The migration is label-free, so startup does not rescan the CDR journal. Do not stop `smg-syslog`. Phone, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

«Тарификация» shows «Нумерация» between «Разрядность» and «Цена». The XLSX needs the same five headers. A file without that column does not replace the snapshot. An empty cell stays empty. A filled cell is a whole number from 0 to 14, or several such numbers separated by `/`, in file order. `0` is kept. The column is not used to rate calls. ABC codes that start with 7 still show 11 in «Разрядность» and still store «Нумерация».

On «География номеров», the «ABC» and «Номер» cells are bold. A blocked row keeps them white. The geography workbook is unchanged. Nothing is written to the switch.

## v1.235.0 — Geography splits the phone into ABC and the local number

The migrator creates `cdr_tariff_abc`. It does not replace `cdr_tariff_direction`, the rater, or the CDR trigger, and it does not rewrite stored rows. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten by this deploy itself. Keep a single `app` replica. Replace the `app` container after migrate. Refresh the browser.

On «География номеров», «ABC» and «Номер» sit between «Город» and «Клиент». ABC is the tariff code that already chooses the city. «Номер» is the rest of «Телефонный номер». A number the tariff does not match leaves both cells empty. The screen aligns ABC to the left and «Номер» to the right. The XLSX stores those cells as text. «Загрузить поставщиков» still reads «Телефонный номер» from a geography export. The new «Номер» column is not the phone. Nothing is written to the switch.

## v1.234.0 — Purchased numbers leave, geography phone column moves

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten by this deploy itself. Keep a single `app` replica. Replace the `app` container. Refresh the browser after the deploy.

«Купленные номера» is gone. The page, its API, and its XLSX slot are gone. DID is still read with GET only, and only for `/numbers/free` and `/numbers/free/facets`. A bookmark of `/purchased-numbers` does not open another catalog. Nothing is written to the switch.

On «География номеров» the phone column is labeled «Телефонный номер» and sits immediately before «Название». The column key stays `number`. The screen and the XLSX use that order. «Загрузить поставщиков» still reads a file whose first four cells are «Категория», «Поставщик», «Город», «Номер». It also reads a geography export by the header «Телефонный номер», so the client column is not stored as the number. A shifted «Номер» is still rejected.

## v1.233.1 — Geography status change survives a catalog reload

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten by this deploy itself. Keep a single `app` replica. Replace the `app` container. Refresh the browser after the deploy so the status dialog sends the on-screen status and title.

A phone load gives every catalog row a new id. The dialog can still change the typed number when that id is gone, the number belongs to one row, and the status and title on the screen still match it. A different status, a different title, or two rows with that number sends nothing. The dialog stays open and shows the server message until it is closed. The line above the table keeps the same message.

## v1.233.0 — Geography can change one active flag

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten by this deploy itself. Keep a single `app` replica. Replace the `app` container. Before the first use, set the NPM proxy read timeout for this site to 300 seconds.

On «География номеров», «Активно» and «Заблокировано» are links for a session with `phones:activate`. That permission is on the admin role only. The app grants it to admin when it starts. The dialog asks for the same «Номер» again and shows the equipment name. The request body is the endpoint id and that number. The server chooses the opposite status.

The switch write is one `updateRowset` on «Оборудование». The filter is nil. The row is the primary key plus «Запись активна» as `0` or `1`. No other SOAP write is sent, and this one is not retried. A following `phones.sync` read replaces the catalog only when the usual snapshot checks pass. The screen reports success when that second read shows the flag changed on that primary key alone and the other fields of that row stayed. A busy phone load, a missing update bit, a non-checkbox column, or a raw cell other than `0` or `1` sends nothing.

## v1.232.1 — Registration status badges stay on blocked rows

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

On «Регистрации», a row whose catalog «Статус» is «Заблокировано» stays black with white text. The «Статус» column keeps the same green «Зарегистрирован» and red «Не зарегистрирован» badges as the other rows. The registration workbook still paints that whole row black with white text. Nothing is written to the switch.

## v1.232.0 — Blocked numbers paint the call and catalog rows

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

«Не подключено» on «Купленные номера» is saturated red with white text. A terminal number whose «Статус» is «Заблокировано» is a black row with white text on «Регистрации» and «Купленные номера», ahead of the other fills. The registration workbook uses the same black row. The purchased number is matched by the hidden DID `msisdn`. That value stays off the response. An empty `msisdn` does not paint the row. The local number alone is not a match.

«Телефонный трафик», «Сырые данные», «География звонков», «Операторы связи», «Трафик SMG», and «Звонки на SMG» paint a call black when that endpoint appears as a calling, called, billing, original, external, authenticated, or redirecting number. The match is the catalog text, or the same 10-digit number with or without a leading 7 or 8. A longer digit string is not a match. A short number matches only as written. Black wins over the call colors, including Parking and the antifraud «Заблокирован» fill. CDR, SMG, and purchased workbooks are unchanged. A failed catalog read leaves those rows uncolored and does not fail the list. Nothing is written to the switch.

## v1.231.1 — Geography list keeps the activation column

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

v1.231.0 stored «Статус» and showed it on «География номеров», but the list query dropped that column at the PSTN join. Opening the page failed before any row was returned. The join now keeps the column, so the page and the geography export open again. The separate PSTN label query is unchanged. Nothing is written to the switch.

## v1.231.0 — Endpoint activation status

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

`phones.sync` also selects «Запись активна» on the equipment page. The technical name comes from `describeTable`. The job does not call `getLookup` for that column. On terminal equipment the value is stored as «Статус»: «Активно» or «Заблокировано». An empty or unrecognized cell on a terminal row fails the job and keeps the previous catalog. Gateways and other types may leave the cell empty. A snapshot that drops every stored status is refused. Until the next successful sync the new cell is empty, and an empty cell is not blocked.

«Статус» is the last column on the three terminal-equipment tabs and on «География номеров». A blocked row is black with white text, ahead of the SIP pink fill and the geography red, yellow, and blue fills. The checkbox «Блокировка» shows how many rows in the current section are blocked, ignoring search and column filters, and filters the table to those rows. The softswitch XLSX and the UFW file do not gain the column. The geography export keeps the full catalog and paints a blocked row black with white text. Nothing is written to the switch.

## v1.230.0 — Poll periods are fixed

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

Registrations poll every 30 seconds, phone numbers every 60 seconds, and incoming groups every 120 seconds. Settings no longer has those interval fields. The checkboxes still start and stop the loops. A settings save arms the next ticks 30, 45, and 75 seconds apart so the three reads do not start on the same second. The first phone load after process start is still 45 seconds, and the first groups load is still 90 seconds. A blocked start retries in 20 seconds.

The home screen still waits two minutes before calling registrations stale, and ten minutes before calling numbers or groups stale. Nothing is written to the switch.

## v1.229.0 — Phone numbers refresh on the export interval

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

When the phone-and-group checkbox is on, `phones.sync` runs every export interval (default 300 seconds). `groups.sync` runs every two intervals (default 10 minutes). Neither starts while the other is running or while `regs.poll` is running. `regs.poll` keeps its own interval and does not wait. The first phone load is 45 seconds after start, the first groups load is 90 seconds. A blocked start retries in 20 seconds. Saving Settings schedules the full periods.

The home screen treats phone numbers as stale after two export intervals, and not sooner than 10 minutes. Incoming groups are stale after two of their own periods, with the same floor. At the default 300 seconds that is 10 minutes for numbers and 20 minutes for groups. A running job is not stale.

«Регистрации», «Телефонные номера», and «Входящие группы» show the last successful load: finish time, duration in whole seconds, and the job summary. Phone numbers also show how many catalog rows have registration and how many do not. An open page refreshes from the local database when that load finishes. A hidden tab, an open filter, or a list past the first page waits and applies the refresh when the page is idle again. Geography keeps its own timer. Nothing is written to the switch.

## v1.228.0 — Unused poll helper is gone

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

The registration poll button helper and the unused RTU SOAP barrel are gone. Registrations, phones, groups, and live calls still read the RTU API. The Settings checkboxes still start `regs.poll`, `phones.sync`, and `groups.sync`. Nothing is written to the switch.

## v1.227.0 — RTU loads stay on the API

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

The unused switch-script runner, its stdout parsers, and the install notes are gone. Registrations, phone numbers, incoming groups, and live calls still read the RTU API. CDR files still arrive in the local FTP inbox. The Settings SSH button still checks the session and still sends no command. On startup the ten `allowed_actions.remote_path` values become the action code. Nothing is written to the switch.

## v1.226.0 — Phone numbers load from the RTU API

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read. Until this load succeeds, the previous phone catalog stays.

«Телефонные номера» no longer has «Загрузить данные». When the existing phone-and-group checkbox is on, `phones.sync` reads the RTU page «Оборудование» in the folder «Оборудование». The first load starts one export interval after the process starts, then alternates with incoming groups. A complete read replaces `phone_endpoints` and `phone_gateways`. Supplier and category stay on a number that remains. An empty read does not wipe a non-empty catalog. A fault, a timeout, a truncated page, a count mismatch, or a snapshot that drops a whole side, passwords, zones, protocols, address lists, or groups leaves the previous rows. Nothing is written to the switch. Compare three rows with the RTU page before trusting geography, registrations, and CDR sides.

## v1.225.4 — One phone keeps the registration that ends later

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read. Until this poll succeeds, the previous registration rows stay.

`regs.poll` was stopping when one phone had two different live registrations. The phone now stays registered when any row is live. Different contacts keep the later «Время окончания регистрации». Equal or unparsed times keep the smaller registration id. That column is requested only when its title occurs once. It is not looked up, it is not stored, and its absence does not fail the read. Nothing is written to the switch.

## v1.225.3 — Registration state asks for its lookup list

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read. Until this poll succeeds, the previous registration rows stay.

`regs.poll` was reading the state cell `Passed` and stopping, because that key is not one of the four interface labels. It now asks for the lookup list once. `getColumnLookup` is used only when the fetched WSDL v2 contains it. Otherwise one `getLookup` follows the accepted `describeTable` style. A key becomes the interface string. «Зарегистрирован», «Перерегистрация», «Не зарегистрирован», and «Инициализация» are accepted. An empty list, a failed list, or any other value, including an untranslated `Passed`, fails the job and does not change `reg_current`. Nothing is written to the switch.

## v1.225.2 — Registration state is read without a lookup list

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read. Until this poll succeeds, the previous registration rows stay.

`regs.poll` was stopping before `selectRowset` because «Состояние» has `have_lookup` and the parsed WSDL has no `getLookup`. A missing or unread list now leaves the cell as it arrived. «Зарегистрирован», «Перерегистрация», «Не зарегистрирован», and «Инициализация» are accepted. Any other cell, including a raw key, fails the job and does not change `reg_current`. When the WSDL does contain `getLookup`, one call without `node` still translates a key. Nothing is written to the switch.

## v1.225.1 — Registration template is read per module

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

`regs.poll` was refusing the only «Регистрации (ПКомм)» object because its path is the shared template `Данные по модулям;;Регистрации`. A summary page is still preferred and is still one read without `node`. When the summary is absent, ПКомм is read once per `signaling-<digits>` module and ПУпр once per `scripting-<digits>` module, at most four of each, from «Активные модули». One failed or truncated module leaves the previous rows. An empty read still does not wipe a non-empty `reg_current`. Compare `/regs` with the RTU registration pages before trusting «Без регистрации». The H.323 balancer page is not read.

## v1.225.0 — Registrations load from the RTU API

Stop `app` before this update. Start one new process only after `migrate` exits. The migration adds nullable `userAgent` on `reg_current`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica. The switch is only read.

«Регистрации» no longer has «Загрузить данные». When the existing registrations checkbox is on, `regs.poll` reads «Регистрации (ПКомм)» and «Регистрации (ПУпр)». The first read is about five seconds after start. Until it succeeds, the previous snapshot stays and «Оборудование» is empty. A non-empty read replaces `reg_current`. Catalog numbers with «Регистрация» = «Да» that are missing from that read stay «Не зарегистрирован». An empty page does not wipe a non-empty table. A fault, a timeout, or a truncated page leaves the previous rows. Compare `/regs` with the two RTU pages before trusting «Без регистрации». Nothing is written to the switch.

## v1.224.0 — Incoming groups load from the RTU API

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container. The switch is only read.

«Входящие группы» no longer has «Загрузить данные». The stored ID and name are replaced by the current RTU page «Входящие группы» when Settings regular phone-and-group load is on. Phones and groups still take turns. A complete read, including an empty list, replaces `routing_groups`. A fault, a timeout, or a truncated page leaves the previous rows. Nothing is written to the switch.

## v1.223.0 — Live-call direction and right-aligned catalog numbers

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» shows «Направление» and the catalog number column sits on the right.

«Направление» stands between «Сторона B» and «Секунды». The text is the same tariff direction as «Телефонный трафик»: only a row whose category is already «Исходящий» is filled, from the outgoing B-number and the longest fitting ABC. Any other category, including «-», stays blank. A dial-exception miss that makes the category «Ошибка» stays blank even when a shorter ABC would match. Spaces around the number are ignored. The «Б-номер» cell is not rewritten. `selectRowset` does not ask for a new column. Nothing is written to the switch.

«Номер» on «Свободные номера» and «Купленные номера» is right-aligned, header and values. The number stays bold. The XLSX export is unchanged.

## v1.222.0 — Home cards count this UTC month

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so the home page counts the current UTC month and paints the UTC clock.

«Звонки, этот месяц» on «Телефонный трафик» and on «Звонки на SMG», and «Минуты, этот месяц» on «Звонки на SMG», count the UTC month. A day belongs to the month when its first seven characters are that month, the same set as `left(day, 7)`. The read uses the day index and stays on that month. A failed read, a timeout, and a count that is not a whole number stay «…». Zero stays 0. During compression the last successful count for that same month stays. Without one, the card shows «…» and the compression sentence. «Минуты, этот месяц» on «Телефонный трафик» is unchanged.

«События Антифрод» no longer holds the rest of the home page. The number is shown when the same disabled-node set was counted less than a minute ago. An older number, a changed set, a failed read, and compression stay «…». A failed read waits a minute before the search runs again. Compression does not start that wait.

The left nav paints the UTC clock red on the home page. A missing phone import row shows «…» for the endpoint and gateway counts. A stored zero stays 0.

## v1.221.0 — Newest live calls first, snapshot in UTC

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» lists the latest start time first and the snapshot line is UTC.

The cell text stays the switch digits. Both `YYYY-MM-DD HH:MM:SS` and day-first `DD.MM.YYYY HH:MM:SS` compare as the same UTC clock. A later stamp is higher. The same second keeps the join order. A blank value, a clock outside 00:00:00–23:59:59, and any other text stay below every parsed stamp. The snapshot line is `UTC` and no longer follows the Settings zone. Nothing is written to the switch.

## v1.220.0 — Live calls show the earliest start time first

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» lists the earliest start time first.

The comparison is the same cell text `YYYY-MM-DD HH:MM:SS`. An earlier stamp is higher. The same second keeps the join order. A blank value and any other text stay below every parsed stamp. `selectRowset` still sends a nil sort. A truncated snapshot orders only the rows that were read. Nothing is written to the switch.

## v1.219.0 — Live calls sorted by start time

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» lists the newest start time first.

The order is applied after the two tables are joined, on every snapshot, including every read page and every signaling or scripting module. A start time of `YYYY-MM-DD HH:MM:SS` is compared as that text, so the cell and the order use the same digits. A later stamp is higher. The same second keeps the join order. A blank value and any other text stay below every parsed stamp and keep that same join order among themselves. The column header does not change the order. `selectRowset` still sends a nil sort. A truncated snapshot orders only the rows that were read. Nothing is written to the switch.

## v1.218.0 — Live call category and the interface call state

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» leads with «Категория» and can show the interface string for «Состояние».

«Категория» uses the same five labels as «Телефонный трафик». The value is computed after the snapshot is joined. `selectRowset` does not ask for a new column. A catalog failure shows «-» and does not paint the row. Until the tariff and dial-exception lists have loaded, a row that still needs the length check shows «-». A list that loaded empty still marks a fitting Russian B-number «Ошибка». Redirect, check, phantom, a malformed B-number, `*` and `#`, and an unknown A-side do not wait for the tariff. The four disconnect-code errors are not on a live call; they still appear later in «Телефонный трафик». The B-number is the outgoing B-number. Row color is unchanged.

«Состояние» stays the key returned by `selectRowset` unless `describeTable` sets `have_lookup` on «Состояние вызова». Then one `getLookup` reads the interface string for that column on the ПУпр table already selected, the summary page or the shared «Вызовы» template. There is no `node` header. A success, including an empty list, stays until that catalog is dropped. A failure retries at most once a minute, leaves the key in the cell, and does not fail the snapshot or show a page error. The Settings access check does not call `getLookup`. Nothing is written to the switch.

## v1.217.1 — Live call seconds from the switch duration

v1.217.0 did not publish an image: the production type check rejected the row after the side lookup. Deploy this release.

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» fills «Секунды» from the switch.

«Секунды» is the whole seconds from «Время разговора, сек» when that column is present, and otherwise from «Время разговора». The technical name still comes from `describeTable`. `selectRowset` asks for it on the same two tables, the summary pages or the per-module templates. A missing title, two copies of one title, or a name that cannot be sent leaves the column out and the round still succeeds. A SOAP fault on that request reads the same page once more without the column and then stops asking until the process restarts. A timeout or an HTTP error is not a second request. An empty duration stays blank. `0` stays `0`. `H:MM:SS` becomes whole seconds. A fractional number drops the fraction.

When the switch has no duration column, the cell is still the whole seconds from «Время соединения» to the snapshot. Those digits stay the switch clock and are read as UTC. A 14-digit `YMDhms` value and a fractional second count. An empty or unparsed connection stays blank. A stamp earlier than the connection shows 0. A failed refresh keeps the previous seconds with the previous stamp. Nothing is written to the switch.

## v1.216.0 — Live call seconds, signaling addresses, and row color

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» shows the duration, the signaling addresses, and the row colors.

«Секунды» follows «Сторона B». The cell is the whole seconds from «Время соединения» to the snapshot stamp. The connection digits stay the switch clock and are read as UTC, the same clock the page already shows. An empty or unparsed connection stays blank. A stamp earlier than the connection shows 0. A failed refresh keeps the previous seconds with the previous stamp. «Время разговора» is still not requested.

«Инициатор» and «Терминатор» follow «Объект набора». `selectRowset` again asks for «Адрес инициатора (сигн.)» and «Адрес терм. устр-ва (сигн.)». The technical names still come from `describeTable`. `describeTable` itself is unchanged. A missing title fails the round and keeps the previous snapshot.

A phantom row is green, the same fill as «Телефонный трафик». An incoming or outgoing parking row is blue, the same fill as the parking status there. The category uses the live tariff and the live dial-exception list, at most once a minute. The B-number is the outgoing B-number on this table. A connected redirect to exact `Service_Parking` is blue. A check call stays unpainted. A catalog failure keeps the calls, shows «-», and does not paint the rows. A tariff failure keeps the calls and does not paint outgoing parking until a list has loaded. Nothing is written to the switch, and PSTN is not called.

## v1.215.0 — Live call sides from the phone catalog

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» drops the signaling addresses and shows the two sides.

«Инициатор» and «Терминатор» are gone. `selectRowset` no longer asks for those two columns. `describeTable` is unchanged. «Сторона A» follows «А-номер», and «Сторона B» follows «Б-номер». Each side is the catalog «Описание» of that number, the same exact match as CDR `bill_ani` and `bill_dnis`. A blank or unknown number is a blue «-». The lookup runs once per snapshot. A catalog failure keeps the calls and shows «-». Nothing is written to the switch, and PSTN is not called.

## v1.214.0 — Live call column names and the UTC clock

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» shows the new column order and paints UTC.

The columns are «Состояние», «Время начала», «Время соединения», «А-номер», «Б-номер», «Инициирующее устройство», «Терминирующее устройство», «Инициатор», «Терминатор», and «Объект набора». The two number columns stay bold. A column stays as wide as its longest cell, including the header. The SOAP titles stay the switch names, so the read is unchanged. Call times stay the switch digits. The snapshot line stays in the Settings zone. Nothing is written to the switch.

While «Текущие звонки» is open, the left nav paints the top UTC clock red, the same row as the CDR tables. When Settings is also UTC, the lower UTC row stays black.

## v1.213.0 — Live calls read the next page

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» follows a full page.

A module read stays one `selectRowset` with offset 0 while it returns fewer than 2000 rows. A full page asks for the next 2000, then the next, up to five pages. Those pages are sequential. A fault on any page drops the round and keeps the previous snapshot. If the next page repeats the Conference ID set, it is not appended and the snapshot is marked truncated. A signaling or scripting name that is not `name-<digits>` fails the round instead of being skipped. The node header, the column set, and the 3 second pause are unchanged. Nothing is written to the switch.

## v1.212.0 — Live calls from signaling and scripting modules

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» reads the per-module call tables.

The two summary pages are still preferred when they sit outside «Данные по модулям». On this switch they are absent. The page then uses the shared templates «Конференции Class 4» and «Вызовы», and the summary page «Активные модули». It keeps only `signaling-<digits>` and `scripting-<digits>`, at most four of each. A fifth such module fails the round. Other module names are not queried. Each call `selectRowset` sends one `node` header with that module's exact name. `getObjects`, `describeTable`, the module list, and the Settings access check do not send that header. «Время разговора» is not requested and is not shown. Nothing is written to the switch, and a call is not hung up. While the section is open, call rows refresh at most once every 3 seconds; the module list refreshes once a minute. A failed round keeps the last successful rows.

## v1.211.0 — Transit-call catalog match

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» can find the two summary tables.

The live WSDL lists `p_parent_id` on `getObjects` and allows the menu path to be empty. The access check and the call page now send that parent as nil, which asks for the whole catalog. A summary page whose path is empty is used when it is the only table with that title. A page outside «Мониторинг ПКомм» is still skipped, and a copy under «Данные по модулям» is still skipped. The read is still `describeTable` and `selectRowset` on those two tables only. Nothing is written to the switch.

## v1.210.0 — Current transit calls

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so «Текущие звонки» appears above «Телефонный трафик».

The new section shows one row per current transit call. While the section is open, the browser asks the app for a snapshot. The app reads the two RTU summary tables «Транзитные вызовы (ПКомм)» and «Транзитные вызовы (ПУпр)» with `describeTable` and `selectRowset`. It does not write to the switch and it does not hang up a call. A snapshot is taken at most once every 3 seconds per process. A failed read keeps the last successful rows and says they are no longer current. An empty successful read clears the table. The Settings access check still calls `getObjects` once.

## v1.209.0 — RTU access check uses the public certificate

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so the Settings text changes.

«API РТУ» no longer asks to paste the site certificate. For a hostname, the public certificate is enough and the certificate field stays empty. «Убрать сертификат» clears a PEM saved earlier. «Проверить доступ» still downloads WSDL v2 and calls `getObjects` once. That call does not write to the switch. Signature and expiry stay on.

## v1.208.0 — RTU access check can trust a pasted certificate

Stop `app` before this update. Start one new process only after `migrate` exits. The migration adds nullable `rtuSoapCaPem` on `app_settings`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica.

The image alone does not make «Проверить доступ» succeed. Paste the switch certificate as Base-64 PEM, save, and run the check again. For an IP address, paste the leaf. A company root is not enough unless that IP is in the certificate. Signature and expiry stay on. The pasted certificates are trusted only by the WSDL download and the one `getObjects` read. The password is still ciphertext and is not written to the socket before the handshake succeeds.

## v1.207.0 — RTU API access check reads getObjects once

Stop `app` before this update. Start one new process only after `migrate` exits. The migration adds nullable `rtuSoapBaseUrl`, `rtuSoapLogin`, and `rtuSoapPasswordCiphertext` on `app_settings`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. Keep a single `app` replica.

Settings stores an HTTPS origin, a login, and a password for the RTU web account. The password is ciphertext and is not returned to the browser. «Проверить доступ» downloads WSDL v2 and calls `getObjects` once. That call lists the tables and procedures the role can see. It does not read context procedures or write masks, and it does not change the switch. The SOAP client can build only that one read. Registrations, phone numbers, and CDR files still use SSH and file intake. A private certificate is trusted through `NODE_EXTRA_CA_CERTS`. The `app` container needs a path to the switch HTTPS port.

## v1.206.0 — Unregistered checkbox sits beside the phone search

There is no migration. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Replace the `app` container so the toolbar order changes.

On «Регистрации», «Без регистрации» sits between «Телефонный номер» and «Сбросить фильтры». The checkbox still limits the list to numbers without a registration. The count in the label is unchanged.

## v1.205.0 — RTU manuals stay off the image

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. Do not redeploy for this release.

The SATEL RTU MTT manuals are a local reference for later API work. They live in `docs/vendor/rtu-mtt/` on the developer machine. Git and the Docker build context both exclude that directory. The image does not contain the PDFs or the extracted text, and the public repository does not either. Registrations, phone numbers, routing groups, and CDR files still use the existing SSH allowlist and file intake. SOAP is not connected.

## v1.204.0 — XLSX columns fit their longest value

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Keep a single `app` replica. An XLSX build in progress is not continued when that process is replaced.

Every XLSX export except «Телефонный трафик» draws a thin border on each cell of the table, turns on the header filter, and sets each column width from the longest value in that column. The width is the character count plus 2, at least 8, and never more than 255. «Данные SMG» and «Трафик SMG» gain the border and the fitted widths; the filter was already there. «Свободные номера», «Купленные номера», and «Ресурс нумерации» keep the border and the filter, and the width is now stored in the file. Registrations, phone numbers, UFW rules, and number geography already had this chrome; a value longer than 253 characters is capped at Excel's maximum. The month file for «Телефонный трафик» keeps its fixed column widths. The export reads its source once. Row text sits in a temporary file beside the xlsx until the widths are known, then that file is removed.

## v1.203.0 — Catalog XLSX does not save again on return

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges. Keep a single `app` replica. An XLSX build in progress is not continued when that process is replaced.

«Свободные номера», «Купленные номера», and «Ресурс нумерации» still save the filtered set once, when the file becomes ready during that visit. Opening the section again does not ask to save the same file. The green banner stays for 15 minutes and offers «Скачать». Closing the banner removes the file. A build that is still running when the section is opened saves once when it finishes. The browser still streams the file. The other exports are unchanged.

## v1.202.0 — Catalog XLSX survives an old page cap

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges. Keep a single `app` replica. An XLSX build in progress is not continued when that process is replaced.

«Свободные номера» and «Купленные номера» still ask DID for 500 rows. If that image rejects the page, the file continues at the announced cap, or at 200 and then 100. Later pages stay on the size that worked. A timeout, a network failure, or an HTTP 5xx does not shrink the page. «Ресурс нумерации» asks PSTN for 500 and, on a 400 from the first page, tries 200 once. The red banner shows the task error. The screens stay at 100. A page that already misses the 30 second limit still fails the file.

## v1.201.0 — Larger catalog XLSX pages

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges. Keep a single `app` replica. An XLSX build in progress is not continued when that process is replaced.

Deploy DID v0.1.137 and PSTN v0.3.46 before this image. «Свободные номера» and «Купленные номера» then read 500 numbers per DID page. «Ресурс нумерации» reads 500 ranges per PSTN page. The screens stay at 100 rows. Each page still times out after 30 seconds, with one immediate retry. A page that already misses that limit still fails the file.

## v1.200.0 — Filtered catalog XLSX

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges. Keep a single `app` replica. An XLSX build in progress is not continued when that process is replaced.

«Свободные номера», «Купленные номера», and «Ресурс нумерации» save the full filtered set, not only the rows already scrolled into view. The file has borders and a filter on the filled table. Address and INN in the numbering file stay text, without links. While a file is forming, those three sections show «Формируем XLSX…». One build per section at a time. The file stays for 15 minutes and can be downloaded again. Every «Сохранить данные» button is now the amber «Экспорт XLSX». «Сохранить расширенные данные» stays the white outline button. The numbering mask parentheses are bold and 14px. Each mask cell is 1.8rem tall. The 500 ms search is unchanged.

## v1.199.0 — Numbering mask cells match the button

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» drops the shadow under each digit of the phone mask. The cells stay the same height as «Сбросить фильтры». A filled digit stays yellow with black text. The 500 ms search is unchanged.

## v1.198.0 — Numbering columns align right

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» aligns the cell text of «Емкость», «ИНН», and «УВр Антифрод» to the right. Headers stay on the left, including the filter buttons, so those menus still open from the left edge of the label. The other columns, the gap line, and the search are unchanged.

## v1.197.0 — Numbering dataset date

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» replaces the «Найти номер» card with «Дата датасета». The date is the Moscow calendar day of the current PSTN load time, already returned as `loadedAt` by `GET /api/summary`. An empty or unreadable time shows «—». A filter refresh does not clear that date and does not mark the card as loading. A date that is not text does not fail the four counts. The ten-digit mask sits on the title row, immediately left of «Сбросить фильтры». Each digit cell is the height of that button and twice as wide as before. Below 896px of the page column the counts stay in pairs and the date card takes the left half of the next row. The 500 ms search is unchanged.

## v1.196.0 — Numbering cards fit the window

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» keeps the five cards on one row when the page column is at least 896px wide. Below that the counts sit in pairs and «Найти номер» spans the row. Below 640px of that column the cards stack. The row does not scroll sideways and does not extend past the window. Each mask cell is one digit wide and does not grow. The title still sits 4px above the figure. The 500 ms search and «Сбросить фильтры» stay as before.

## v1.195.0 — Numbering resource cards stay on one row

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» keeps the five cards on one row. «Найти номер» is at least 280px wide. Each count is at least 160px wide. A narrower window scrolls that row only; the table stays full width. The title sits 4px above the figure. A wrapped filtered count uses a tighter line height. The mask, the 500 ms search, and «Сбросить фильтры» on the title row stay as in v1.194.0.

## v1.194.0 — Numbering resource search is the fifth card

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» keeps the four counts and adds «Найти номер» as the fifth card. «Сбросить фильтры» sits on the title row, at the right. Below a content width of 1536px the counts are two by two and the search card spans that row. At 1536px and wider the five cards are one row. The mask is still ten digits, `(XXX) XXX-XX-XX`. A filled digit is yellow with black text. Digits are 12px. The same 500 ms search still filters the table, the counts, and the column menus together.

## v1.193.0 — Numbering resource matches the current PSTN columns

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» columns, left to right, are ABC, «Начало», «Конец», «Емкость», «Оператор связи», «Территория ГАР», «Юридический адрес», «ИНН», «УВр Антифрод». «Юридический адрес» has no filter. A non-empty address opens Yandex Maps. An INN of 10 or 12 digits opens the DaData party card. Any other value stays text. An empty cell stays empty. «Начало» and «Конец» stay bold. A red line marks an ABC numbering gap stored on the current PSTN dataset. One gap is one line, including across a loaded page. Filters do not recompute the gaps. Diff columns stay off this page.

## v1.192.0 — Numbering resource inside REG

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. REG does not keep a copy of the ranges.

«Ресурс нумерации» is an internal page at `/numbering-resource`, immediately after «Купленные номера», with `phones:read`. The external link is gone. The page reads only the current PSTN dataset through `GET /api/ranges`, `GET /api/ranges/facets`, and `GET /api/summary`. The browser never calls PSTN. No lookup key is sent. `dataset`, diff columns, import, and export are not available. On this Docker host the PSTN URL must stay `http://pstn_app:5555`. A public HTTPS URL can fail from the `app` container.

The four cards are «Найденные диапазоны», «Операторы связи», «Территории ГАР», and «Суммарная ёмкость». With a filter they show the filtered count over the full count. A phone mask that matches more than 10 000 ranges shows «…» for capacity. «Начало» and «Конец» are bold black, formatted `000-00-00`. «Найти номер» is a 10-digit mask. Column menus filter ABC, operator, GAR territory, INN, and UVR together.

## v1.191.0 — Purchased numbers inside REG

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. DID rows are not written. REG does not keep a copy of either catalog.

«Купленные номера» is an internal page at `/purchased-numbers`, immediately after «Свободные номера», with `phones:read`. It reads DID `GET /api/backend/api/v1/numbers/purchased` and its facets. The same Settings → DID URL and `ADMIN_API_TOKEN` are used. The browser never sees the token. Responses drop `msisdn` and the provider key. «Клиент» and «Подключено в РТУ» stay. «Нет в РТУ» is a client value, not an empty cell.

The toolbar is «Телефонный номер» and «Сбросить фильтры». A phone hit in «Номер» is yellow, and «Номер» is bold black. Column menus search and filter together, including the phone query. A price search of `1500` or `1 500` is sent as `1500` on both catalog pages. The selected price filter stays `1 500`.

«Нет в реестре» paints the row with the geography blue. «Не подключено» paints the geography red, and «Внешняя нумерация» paints the geography yellow. A registry miss wins. «Своя нумерация» has no fill. The two catalog nav links do not prefetch.

## v1.190.0 — Free numbers inside REG

The migration adds `didBaseUrl` and `didApiTokenCiphertext` on `app_settings` only. It does not rewrite phone, tariff, CDR, or PSTN rows. Migrate before the new `app` process. Do not stop `smg-syslog`.

«Свободные номера» is an internal page at `/free-numbers`, in the same nav slot, with `phones:read`. «Ресурс нумерации» stays an external link. The table reads DID `GET /api/backend/api/v1/numbers/free` and its facets. The browser never sees `ADMIN_API_TOKEN`. Settings → DID stores the UI origin and the token the same way PSTN stores its key. On this Docker host the URL is `http://did-frontend:3000`. An empty URL save stores `https://did.finenumbers.com` again, and that public origin fails from the `app` container. Until the token is saved, the page opens and says so.

The toolbar is «Телефонный номер» and «Сбросить фильтры». A phone hit in «Номер» is yellow, and «Номер» is bold black. Column menus search and filter together, including the phone query. «Телефонные номера» shows «Без регистрации» between that search field and «Сбросить фильтры» on registered trunks. The checkbox still clears with the button.

## v1.189.0 — Purge continuation, impossible clocks, traffic reset

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. A `cdrAt` or Parking `loggedAt` that was already stored stays where it is.

A successful month delete clears `continueDelete` on every purge row of that month before the import hold is released. A failed delete still keeps the flag. If the flag cannot be cleared, the hold stays and the inbox does not refill that month. A quiet restart with no committed batch still deletes nothing.

A new CDR line whose `cdr_date` is not a real clock (`2026-02-31`, hour `25`, year `0099`) is still imported. Its `cdrAt` is left empty. The shared date parser used by VoIPmonitor is unchanged. A Parking detail header that is not a real clock is stored with `loggedAt` null and stays off «Таймаут АнтиФрода». A valid header, including a padded day, is unchanged.

«География номеров» leaves «География» empty when the operator is known and the territory is empty. «Нет в реестре МинЦифры» stays the label only when the operator was not determined. Row color is unchanged. A blank «ТЕРМ. емкость» filter also matches a missing key. `" 10 "` and `"0"` stay as stored. The registration facet search looks through every value, then applies the limit, and the chosen filter stays the raw token. A failed PSTN fill request paints only the ids that were sent and stops. Unconfigured PSTN still paints the open blanks.

«Сбросить фильтры» on «Телефонный трафик», «Операторы связи», «География звонков», and «Сырые данные» sits after «Фантомный», «Ошибки звонков», «Паркинг», «Проверка», «Неуспешный», and «Успешные». The month stays on the right. The button still clears the same fields. SMG toolbars are unchanged.

An SMG workbook stays with the user who built it for 15 minutes after it becomes ready, including when the build itself took longer than 15 minutes. After login, `next` must stay on this app. A path with a backslash or whitespace opens `/`.

## v1.188.0 — Geography phone search, endpoint order, Ошибки АнтиФрод

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten.

«Регистрации» is ordered by «Телефон». «География номеров» is ordered by «Номер», then id. «Телефонные номера» lists endpoints by «Номер оконечного оборудования», then id. An empty number is last. Gateway pages break name ties by id. Phone exports stay ordered by name.

«География номеров» puts «Телефонный номер» on the filter row, immediately left of «Сбросить фильтры». The query is a case-insensitive substring of «Номер», applied after 300 ms. A hit in «Номер» is painted yellow. Column filters and the query apply together, and a column menu keeps the query. «Сбросить фильтры» clears the query, the column filters, and the open menu. «Сохранить данные» is still the full catalog.

«Данные SMG» paints a phone-search hit yellow in «Входящий номер вызывающего», «Исходящий номер вызывающего», «Входящий номер вызываемого», and «Исходящий номер вызываемого». «Трафик SMG» keeps its existing yellow marks. Both pages, and every other table that has «Телефонный номер», put «Сбросить фильтры» immediately to the right of that field. On the SMG tables the button clears the query, the column filters, and the time sort. The month and the node stay.

The SMG navigation item and the page heading are «Ошибки АнтиФрод». The columns «АнтиФрод» and «Статус АнтиФрод» keep those names.

## v1.187.0 — Category on a number, three geography row colors

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Deploy does not fill «Категория».

«Категория» is stored on `phone_endpoints.data` under that key, the same way as «Поставщик». «Телефонные номера» shows it immediately after «Поставщик» when the softswitch file does not already have the column. Gateways do not show it. A blank filter on either column matches a missing key and a stored empty string. Other phone columns are unchanged. The softswitch XLSX template does not add the column.

«География номеров» reads the same value. Column order is «Категория», «Поставщик», «Город», «Номер», then the rest as before. «Номер» is bold black. «Сохранить данные» uses that order and the same row colors as the screen.

The old red row is yellow. It is still the tariff direction that is not «Мобильные РФ», «Бесплатный вызов», or «г. …» with a place name. Red is now a number PSTN did not determine: no PSTN key, or a cache row with no operator, or the label «Нет в реестре МинЦифры». A national number that is not in the cache yet stays uncolored until the lookup returns, so the first page does not flash red. A lookup error, or PSTN left unconfigured, paints that row red and the error is retried later. A found operator is not red, even when the territory is empty. Blue is an empty «Поставщик» or an empty «Категория». Red wins over yellow, and yellow wins over blue. The download has no in-flight lookup, so a number still missing from the cache is red in the file.

«Загрузить поставщиков» still requires `phones:request`. The first four headers must be «Категория», «Поставщик», «Город», «Номер», in that order. Columns to the right are ignored, so a geography download can be edited and uploaded. «Город» is not written. An empty category cell clears the category, and an empty supplier cell clears the supplier, only for numbers present in the file. A number absent from the file is left alone. A file that is not in this shape, including the old two-column supplier file, is rejected and writes nothing. A cell is at most 200 characters. `phones.sync` keeps a non-empty category by the trimmed terminal number, separately from the supplier. Changing the number text drops that annotation. An empty snapshot of a live catalog is still rejected.

## v1.186.0 — Save stays the rightmost action

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten.

«География номеров» drops «; пустые ячейки дозапрашиваются при просмотре» from the subtitle. The page still fills empty operator and geography cells. The buttons are unchanged.

«Телефонный трафик» puts «Сохранить расширенные данные» to the left of «Сохранить данные». The extended button stays white and still exports the detail. The plain button stays black and is the rightmost. The jobs are unchanged.

«Данные SMG» puts «Повторить импорт» to the left of «Сохранить данные». «Повторить импорт» is the white outline button and still requires `phones:request`. «Сохранить данные» stays black and is the rightmost. «Трафик SMG» has no retry button.

## v1.185.0 — Geography actions sit on the title row

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten.

«География номеров» places «Загрузить поставщиков» and «Сохранить данные» on the title row, aligned to the right, the same way «Телефонные номера» places its actions. «Загрузить поставщиков» is the white outline button and sits to the left. «Сохранить данные» is the black primary button and is the rightmost. «Сбросить фильтры» stays on the next row, at the smaller toolbar size. «Загрузить поставщиков» still requires `phones:request`. «Сохранить данные» stays available without that permission. The supplier file, the catalog export, and the mutual disable while either action runs are unchanged.

## v1.184.0 — A bad clock no longer stops the journal

There is no migration. Stop `app` before the update and start one new process only. Do not stop `smg-syslog`. Phone, tariff, CDR, and PSTN rows are not rewritten. Parser version stays 9. Syslog cards are not deleted. The Parking byte cursor does not move.

A stored `cdr_date` or SMG `setup_time` that matches the digit shape but is not a real clock (`2026-02-31`, hour `25`, 29 February in a common year) no longer aborts `syncCdrAtFromCdrDate` or the antifraud charts. That row keeps the `cdrAt` it already has. The file importer still accepts the line, so a dump is not left in the FTP inbox as poison. Fractional seconds still sync.

A CDR month delete writes the deleted count and `continueDelete` in the same transaction as each call batch. A lock timeout retries that batch. A failure after a committed batch keeps the import hold until the next start finishes the month. A quiet restart, and any purge that failed before its first committed batch, still deletes nothing. Older `job_runs` are not marked for continuation. `cdr.tariff.rate` is not blocked for the whole pass.

A syslog slot is closed only when both `.log` and `.log.gz` are absent. A read error leaves the checkpoint where it is. The one-time Parking journal wipe deletes `radius_calls` and writes its done flag in one statement. «География номеров» keeps asking the rest of the open page after one PSTN error, and a success does not lift the 60-second pause. A further page is replaced when `phones.sync` changes the catalog. `POST /api/auth/sign-in/email` is rejected. Username sign-in is unchanged. Phone and gateway pages break name ties by id. Exports do not.

## v1.183.0 — Phone suppliers, geography export, blank capacity as Премиум

Migrate before the new `app` process. The migration drops `enrich_jobs` and `EnrichJobStatus` only. It does not rewrite phone, tariff, CDR, or PSTN rows. Stop `app` before the update and start one new process only. Do not stop `smg-syslog`. The migration is label-free, so startup does not rescan the CDR journal. Leave the old `reg_enrich_data` volume in place; this release does not delete it.

«Обогатить данные» (`/enrich` and `/api/enrich`) is gone. Month XLSX, CDR import, and the PSTN and GeoIP caches stay.

«Поставщик» is stored on `phone_endpoints.data` under that key. «Телефонные номера» shows it immediately after the terminal number when the softswitch file does not already have the column. Gateways do not show it. «География номеров» reads the same value. «Сохранить данные» downloads the full catalog, not the open page and not the current filters, as one XLSX with thin borders. A city that would paint the row red uses the same fill. The file refuses to truncate past the Excel row limit. «Загрузить поставщиков» takes an XLSX whose first row has «Поставщик» and «Номер». A match writes the phone row; a number that is not in the catalog is counted and does not create a row. An empty supplier cell clears the stored value. The cell is at most 200 characters.

`phones.sync`, both the manual load and the scheduler, keeps a non-empty supplier when the trimmed terminal number is unchanged, including when the other fields change. A number that is absent from the new snapshot is deleted with its supplier. Changing `7495…` to `8495…` is a different number and drops the supplier. An empty snapshot of a live catalog is still rejected and leaves suppliers in place. A failed SSH pull does the same. A snapshot that has gateways and no endpoints is not empty and removes every endpoint, including its supplier. The softswitch XLSX template is unchanged: it does not add «Поставщик», and a blank capacity stays blank in that file.

A blank «ТЕРМ. емкость» is shown as «Премиум» on «География номеров», «Регистрации», and the phones table, including a number with no catalog row. The stored JSON stays empty, so the next sync does not write the word back. «0» stays «0». «Канальность» on client traffic detail remains the error counter. The CDR call type of that name is unchanged.

## v1.182.0 — Number geography fills missing PSTN cache rows

There is no migration. Stop `app` before the update and start one new process only. Do not stop `smg-syslog`. Phone, tariff, and CDR rows are not rewritten. A PSTN cache row that already exists is not refreshed and is not deleted.

«География номеров» still reads operator and geography from the shared `pstn_phone_cache`, including a row older than 24 hours. A pair of empty cells means that number has never been stored. The open page then asks PSTN for those catalog endpoints, 16 ids at a time and at most 8 lookups at once, and writes the answer with the same upsert CDR import, month export, and CSV enrich already use. While the row is younger than 24 hours those paths reuse it and do not call PSTN. A cached miss stays «Нет в реестре МинЦифры» and is not asked again. Numbers the reader has not loaded are not asked. A transport error is not stored; that number is skipped for 5 minutes. Three timeouts or network failures pause new lookups for 60 seconds. One unauthorized response pauses them for 10 minutes. A Retry-After longer than 2 seconds fails that number and does not hold the request. The table paints the cells in place. The timer, the filters, and the red-row rule are unchanged.

## v1.181.0 — Number geography sits under incoming groups

Migrate before the new `app` process. The migration adds `numberGeographyRefreshEnabled` (default on) and `numberGeographyRefreshIntervalSec` (default 60) to `app_settings`. It does not rewrite phone, tariff, CDR, or PSTN rows. Do not stop `smg-syslog`. One `app` process. The old process does not read the new columns.

«География номеров» is the next primary item under «Входящие группы», at `/number-geography`, with `phones:read`. It lists every endpoint that has a terminal number, ordered by that number, then id. Gateways are absent. The same number on two endpoints stays two rows.

«Номер» is the terminal number. «Клиент» is «Описание». «Канальность» is «ТЕРМ. емкость». «Название» is the equipment name. «Поставщик» is empty. «Город» is `cdr_tariff_direction` of the stored number: a direction that starts with «г. » is shown without that prefix (`г. Москва` → `Москва`). «Мобильные РФ» and «Бесплатный вызов» stay as written. Any other direction, including an empty one and a bare «г. », paints the whole row red. «Оператор связи» and «География» come from `pstn_phone_cache`, including a row older than 24 hours. This screen does not call PSTN. A number that has never been looked up stays blank. A cached miss is «Нет в реестре МинЦифры».

Each column header filters like «Телефонные номера»: AND across columns, OR inside one column, and the open column’s counts ignore its own selection. A page that is not filtered by city, operator, or geography limits the catalog first and only then rates those rows. Filtering or faceting those three columns rates the selected catalog.

«Опрос и артефакты» gains «Автообновление географии номеров» and its interval (30–86400 seconds). The timer reloads the open first page and keeps the filters. It pauses while the tab is hidden, while a filter menu is open, while a request is in flight, and after the reader has loaded a further page. It does not start a job and does not reschedule registrations, export, or side refresh.

## v1.180.0 — A missing radius timing line still fills the delay cell

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored rows are not rewritten. Parser version stays 9. Syslog cards are not deleted. Stored delay arrays are not rewritten.

The table, both workbooks, and the call panel read milliseconds from the card text on open. `(in N ms)` still wins. When that line is absent, the second number of `Accs-Reply ... Time [a:b]` is the delay, including `0`. `Conn ... Time [a:b]` is not a reply and does not fill a cell. A reply that already has `(in N ms)` keeps that value when `Time [a:b]` is one millisecond higher.

A send logged without `Access request ... Server[n]` still appears in the summary as «сервер не назван», with the reply and its milliseconds. That row does not fill «Dev AF», «Prod AF», or «Parking». The category and the status are unchanged. The shared secret stays in the card text and stays out of the summary.

«Задержка АнтиФрода» keeps the arrays written when the card was saved. A reply saved with an empty array stays off the chart. A card whose arrays are still null is filled by the existing pass, which now uses this rule. New saves write the new samples.

## v1.179.1 — The node menu does not import the database client

v1.179.0 did not publish an image. The dashboard page imported the node helper that also opens Prisma, so the client build could not resolve `dns`, `fs`, `net`, or `tls`. This release keeps the node reads on the server. The screen, the queries, and the deploy rules are the v1.179.0 text below. Stop `app` before this update and start one new process only.

## v1.179.0 — Antifraud charts can show one SMG node

Stop `app` before this update and start one new process only. There is no migration. Do not stop `smg-syslog`. Do not change the Parking host. Stored rows are not rewritten. Parser version stays 9. Syslog cards are not deleted.

The dashboard menu gains a node list to the left of the traffic class. It is shown only for «Ответы АнтиФрода», «Задержка АнтиФрода», and «Таймаут АнтиФрода». The default is «Все узлы Eltex SMG-1016M», and those three charts keep the queries they have now. A node is listed when its «АнтиФрод» box is on and it has an identifier. The label is the node name from Settings.

Choosing a node limits «Ответы» and «Задержка» with `n.ip` on the existing identifier join. The card match stays by tag. «Таймаут» adds `src_ip` after the existing `logged_at` window: `Packet-Src-IP-Address` must equal that node's syslog IP. Counts on «Ответы» add up to the combined chart. Delay averages do not. Parking rows whose source IP is not a listed node, including a node with «АнтиФрод» off, stay in «Все узлы» only. An address that is not in the menu does not read CDR or the journal. Turning the box off drops that node on the next read. One old `app` process ignores `node` and draws the combined chart under the node name, so that process must be stopped first. Before trusting a node's «Таймаут», compare recent `radius_calls.src_ip` with that node's IP. A node whose address never appears has an empty timeout chart. «Ответы» and «Задержка» still follow the identifier.

## v1.178.0 — The call summary paints the antifraud verdict and the server

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored rows are not rewritten. Parser version stays 9. Syslog cards are not deleted.

The summary above the syslog text paints «Пропущен» and Access-Accept bold green (`text-green-600`), «Заблокирован» and Access-Reject bold red (`text-red-600`), and the server name with its address bold blue (`text-blue-600`). An unknown address is the blue server name. Milliseconds, «вызов снят», the request id, and the attempt stay plain. «Отказ не применён» stays plain when the server line is Access-Reject. The syslog text under the summary, the traffic table, and the workbook are unchanged.

## v1.177.0 — A restart continues only the purge that was running

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored rows are not rewritten. Parser version stays 9. Syslog cards are not deleted.

A quiet restart deletes nothing. If `cdr.purge.month` is running when `app` stops, that month keeps its import hold and the new process finishes the delete, including when calls remain. Older interrupted purges are not continued into a call delete. History resume, when calls are already gone, is unchanged. Do not deploy while a month delete is running unless that continuation is intended.

UFW export sheets are unchanged. The download toast counts endpoints whose registration is neither «Да» nor «Нет»; those rows stay out of the file. A missing count header keeps the previous toast.

Phone search on «Телефонные номера» does not apply after a tab change. An SMG workbook stays with the user who started it. Another user cannot download it or replace it while it is fresh. A failed build can be replaced.

## v1.176.0 — Unused export types are gone

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored rows are not rewritten. Parser version stays 9. Syslog cards are not deleted.

Two type aliases with no references are removed: `SheetKind` on the enrich workbook borders and `UfwHeader` on the UFW phone export. Screens, workbooks, FTP, and the SMG trace walker are unchanged.

## v1.175.0 — The nav clock matches the open table

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored rows are not rewritten.

One left-nav clock value turns red (`text-red-600`). The label stays black. The date and the database size stay as they are. The red row is the clock of the open table, chosen by place, so two rows with the same offset are not both red.

«Телефонный трафик», «Операторы связи», «География звонков», «Сырые данные», «АнтиФрод», and «Архивы Syslog» paint `UTC`. «Регистрации», «Аудит», and «Задачи» paint only the bottom Settings row, even when that row is also labeled `UTC` or `UTC+3`. «Трафик SMG» and «Данные SMG» paint the selected node's saved «Пояс CDR» on the same click as the node menu. UTC and Moscow use their own rows. Kaliningrad and Novosibirsk paint the Settings row only when that row is the same zone. «Нет данных», an empty node menu, and a page with no single clock leave all three times black. Switching the syslog node does not move the red clock. A node left at the default «Пояс CDR» paints `UTC`.

«Трафик SMG» fills a row gray, the same shade as «Недозвон» on phone traffic, when the Parking delay cell has a value, including `0` and a «Заблокирован» call. A blocked call with an empty Parking cell is red, the same shade as «Ошибки звонков». Dev and Prod delays do not paint a row. «Данные SMG» and the workbook are not filled.

## v1.174.0 — Sidebar keeps a Moscow clock

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored rows are not rewritten.

The left nav shows `UTC+3` between `UTC` and the Settings display zone. That row is `Europe/Moscow` on the same tick as the other clocks. The date above them stays the UTC calendar day. Choosing Москва shows two identical `UTC+3` rows. Choosing UTC shows `UTC`, then `UTC+3`, then `UTC` again. The hint under «Часовой пояс дат» says the `UTC+3` row is always Moscow and the row under it follows the selected zone.

## v1.173.0 — Antifraud history starts at this deploy

Stop `app` before this update. There is no migration. Keep one `app` replica. Do not stop `smg-syslog`. Parser version 9 deletes every syslog card once, blanks stored CDR antifraud labels in pages of 2000, and deletes every `radius_calls` row once. The Parking byte cursor does not move. The pass then marks the end of the newest syslog file and does not read the archive. A leftover v1.172.0 process writes version-8 cards back if it is still running. A later restart does not repeat the journal delete. Rollback does not restore the deleted cards or journal rows.

After the cut, «АнтиФрод» and «Статус АнтиФрод» on stored SMG rows are «Нет данных» / «Неизвестно» until a new card is assembled from bytes after the mark. Delay columns are empty because the cards are gone. «Таймаут АнтиФрода» is empty until Parking writes new rows. Old syslog and the old `calls.log` are not reread. Rows that arrive after the delete stay.

The cut waits if a month purge or `VACUUM FULL` is already running, and runs on the next drain tick. It does not run inside `migrate`.

Settings month delete now also removes the Parking journal for that UTC month, the syslog cards owned by that SMG month, and the delay arrays on those cards. Undated journal rows are not in a month and are not removed by month delete; the one-time wipe does remove them. `VACUUM FULL` also copies `radius_calls` and `smg_call_traces`. The free-space check includes those tables.

Delay headers in both SMG tables and both workbooks are «Dev AF», «Prod AF», and «Parking». «Трафик SMG» and its workbook no longer have «Минуты»; «Секунды» stays the CDR `duration`. «Данные SMG», Satel minutes, and the Settings «Минуты» columns stay. The AntiFraud month menu sits on the right. Dashboard series stay «Dev», «Prod», and «Parking».

## v1.172.0 — The antifraud panel lists every sent request

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Parser version stays 8. Syslog cards are not deleted. Stored CDR labels are not rewritten. Delay columns stay «Вход Dev», «Вход Prod», and «Parking».

The summary above the syslog text lists each `Request ID [n] is sent` on its own line, in log order. A resend of the same Request ID is «попытка 2», «попытка 3», and so on. A send that timed out says «нет ответа». The Access-Accept or Access-Reject, its `in N ms`, and «вызов снят» stay on the send that received that reply. A single send keeps the previous wording, without «попытка». «Вход Dev», «Вход Prod», and «Parking» still take milliseconds only from `got valid reply (in N ms)`, so a timeout does not add a sample and a reply is not repeated once per attempt. The category and the status are unchanged. The shared secret stays in the card text and stays out of the summary. Rollback to v1.171.0 restores the one line per server and does not delete cards.

## v1.171.0 — SMG antifraud is one Radius out-seize request

Stop `app` before this update. There is no migration. Parser version 8 deletes every syslog card on the first turn, then marks the end of the newest syslog file and does not read the archive. Checkpoints that are not version 8 are deleted and their JSON is not read. `smg-syslog` keeps writing. The Parking journal is not deleted. Keep one `app` replica. A leftover v1.170.0 process still writes version-7 cards; if it is running when the cards are deleted, it writes them back.

The wipe runs in the new process, about five seconds after it starts, not in `migrate`. It also blanks stored CDR antifraud labels, so existing rows stay «Нет данных» / «Неизвестно» until a card is assembled from bytes after the mark. «Ответы АнтиФрода» and «Задержка АнтиФрода» lose the history that lived on the deleted cards. «Таймаут АнтиФрода» still counts Parking `radius_calls`. Rolling back to v1.170.0 deletes the version-8 cards and does not restore them.

The exchange is one authorization at outgoing seize: `Set RADIUS-profile`, then `RADIUS: Accs-Request [out-seize]`, then one reply. `Accs-Request for Antifraud` and `Set Antifraud RADIUS-profile` are not that exchange. `USE_AF 0` probes do not label the call «Не отправлялся». Accounting is not a second stage and is not stored. The server address chooses the delay cell. The headers are «Вход Dev» (`91.195.253.131`), «Вход Prod» (`91.195.252.131`), and «Parking» (`5.227.161.183`). «Выход Dev» and «Выход Prod» are gone from both SMG tables and both workbooks. The milliseconds are `got valid reply (in N ms)`. `Time [a:b]` is not the cell. `h323-call-origin` does not choose a column.

An accept is «Пропущен». A later request after a timeout or a reject is «Повтор», not «Разбор не сошёлся». A reject that releases the call is «Заблокирован». A reject that leaves the call up is «Отказ не применён». A sent request with no verdict is «Нет ответа сервера», or «Снят без ответа сервера» when Radius releases the call. An open card with no verdict stays «Ожидание АнтиФрода», including while one server is exhausted and the next request has not been sent. A closed profile that never sent is «Запрос не ушёл». A closed call with no profile and no request is «Не проверялся». The call panel lists servers without «Вход» / «Выход» headings. The shared secret stays in the card text and stays out of the summary. A node with «АнтиФрод» off still shows «Нет АнтиФрода» and empty delay cells.

## v1.170.0 — SMG menus show the node name from Settings

There is no migration. Do not stop `app`. Do not stop `smg-syslog`. Stored CDR rows are not rewritten. There is no new index on `smg_cdr_records`.

«Трафик SMG» and «Данные SMG» name each gateway from Settings → Syslog — SMG. The link is `identifier = lower(btrim(device_sign))`. The menu lists a node only when that month has calls, as `Название (счётчик)`, in settings name order. The count ignores the phone search and the column filters. A node with no identifier, and a node with no calls this month, are omitted. The first open can land on a different node than before, because the order is the node name, not `device_sign`.

Calls whose «Узел» is blank or does not match a saved identifier share the last item, «Нет данных», and only when that month has such calls. The table column «Узел» stays the raw CDR value, so an unknown token or a blank cell stays visible. The workbook file name uses the menu name. «Ответы АнтиФрода» and «Задержка АнтиФрода» still omit a call that does not match an identifier. «Нет данных» in the menu does not paint «Нет АнтиФрода».

A CDR row with an empty Device Sign is stored. Its call key starts with the record separator, then the UniqueTag, or the sequence number and the setup time. Two blank-node calls with the same tag, or the same sequence and setup time, stay one call. A blank node with neither is still a bad line. Files already in the inbox only because of «пустой узел» are read again by the next `smg.import`: new rows are inserted, duplicates are skipped, and a file with no other bad line is deleted. A file already deleted is not recovered. Do not empty the inbox before this update.

The page still reads `(device_sign, disconnect_time, id)`. The month's distinct signs are grouped once and kept in the process until the next completed `smg.import`. A later page, a column filter, and a facet do not walk the month again. An empty selection still matches nothing.

## v1.169.0 — A Syslog SMG can be marked as having no antifraud exchange

Stop `app` before this update. Start one new process only after `migrate` exits. One migration adds `antifraud_enabled BOOLEAN NOT NULL DEFAULT true` on `smg_syslog_nodes`. It does not rewrite CDR rows, syslog cards, or checkpoints, and it does not add an index on `smg_cdr_records`. `smg-syslog` keeps writing. Do not stop it. Existing nodes stay enabled. Rolling the app back leaves the column in place; the previous drain does not read it and assembles cards again.

Settings → Syslog — SMG has an «АнтиФрод» checkbox on each node and on the add form. The box is on until an operator turns it off. Turning it off requires an identifier. Clearing the identifier while the box is off is refused. A timezone save and a rename that omit the field leave it unchanged.

While the box is off, UDP reception and the syslog archives continue. The trace drain does not call `stepDevice` for that IP, and the checkpoint stays where it is. Global label and delay backfill passes still run. Calls whose «Узел» is `lower(btrim(device_sign))` equal to that identifier show «Нет АнтиФрода» in both «АнтиФрод» and «Статус АнтиФрод». The five delay cells stay empty. The call panel says «Нет АнтиФрода.» and does not load the card text. A filter for any other antifraud value matches nothing. A filter for «Нет АнтиФрода» matches the calls. The facet menu for that column offers only that value and ignores its own selected chip. Both workbooks use the same mask. Stored `af_category` is not rewritten.

«Ответы АнтиФрода» and «Задержка АнтиФрода» add `antifraud_enabled` to the existing node join, so a disabled node's stored verdicts and delay arrays are not drawn. The chart cache key includes the flag. «События Антифрод» does not count cards whose `device_ip` belongs to a disabled node. «Таймаут АнтиФрода» and the Parking journal are unchanged: `radius_calls` has no SMG node.

Turning the box on lifts the mask at once. Cards and labels already stored are shown again. The unread syslog tail is assembled from the frozen checkpoint, one slot per drain tick, oldest first, so that node's live tail waits. Other nodes still get their slot on the same tick. A node that has never had a live mark still seeds the mark at the end of the newest file and does not read older bytes.

## v1.168.2 — Antifraud chart legends sit below the time labels

There is no migration. Do not stop `smg-syslog`. Keep one `app` replica.

On «Ответы АнтиФрода» and «Задержка АнтиФрода», the color legend is below the minute labels, on both the day chart and the two-hour chart. The minute labels stay against the line. Other dashboard charts have no legend.

## v1.168.1 — Delay chart reads the stored millisecond arrays

There is no migration. Do not stop `smg-syslog`. Keep one `app` replica. Stored delay arrays are not rewritten.

«Задержка АнтиФрода» again reads `af_ms_dev`, `af_ms_prod`, and `af_ms_parking` from the one card on a call. v1.168.0 asked Postgres to unnest an integer, so both delay charts answered «График звонков недоступен.» An empty array still adds no point. A null array still drops the call. Two cards on one call still contribute nothing. A measured 0 ms is still a point.

## v1.168.0 — Antifraud charts in UTC, and the CDR zone of each SMG

Stop `app` before this update. Start one new process only after `migrate` exits. Two migrations run. `20261022120000_smg_cdr_af_labels` adds `unique_tag_norm`, `radius_session_norm`, `af_category`, and `af_status` on `smg_cdr_records`, plus three indexes. `20261022180000_smg_af_charts` adds nullable `af_ms_dev`, `af_ms_prod`, and `af_ms_parking` on `smg_call_traces`, `cdr_timezone` on `smg_syslog_nodes` (default `UTC`), and an index on `smg_cdr_records(setup_time)`. The indexes block writes on `smg_cdr_records` until they finish and do not rewrite stored call text. Neither migration fills the new values. `smg-syslog` keeps writing. Syslog cards are not deleted. Parser version stays 7. The archive is not reread. Parking rows are not rewritten.

The dashboard menu gains «Ответы АнтиФрода», «Задержка АнтиФрода», and «Таймаут АнтиФрода». Each has the UTC day and the rolling two hours. There is no blue tail. «Ответы» counts SMG calls by the stored antifraud category. A row whose category is still null is not drawn. The drain fills those nulls after `app` is up, newest first. A call whose gateway identifier does not match «Узел» is left off that chart and off «Задержка». `setup_time` is read in the node's «Пояс CDR» and placed on the UTC minute. «Таймаут» counts Parking `radius_calls` by `logged_at`, which is already UTC. An empty delay minute is a gap. A measured 0 ms is a point. The point is the integer mean of the stored samples. Two cards on one call contribute nothing. A past minute can still change.

The SMG tables and workbooks still compute the five delay cells from the card text. The chart reads the three arrays written when the card is saved. Cards already stored are filled in batches of 200. Until that pass finishes, the delay chart says the history is still filling. Changing «Пояс CDR» recomputes the charts on the next read and does not rewrite the arrays. The default is UTC until the operator sets the real zone. The chart cache includes those zones.

«АнтиФрод» shows the date, the time, the month, and the load-clock tooltip in UTC. The chip on other pages stays on the browser clock. The visible elapsed text is unchanged.

Both SMG tables and both workbooks rename «1 Dev» to «Вход Dev», «1 Prod» to «Вход Prod», «2 Dev» to «Выход Dev», and «2 Prod» to «Выход Prod». «Parking» stays. The column ids stay.

Settings → Syslog — SMG has «Пояс CDR» on each node: UTC, Kaliningrad, Moscow, Novosibirsk.

## v1.167.0 — SMG call card reads the outgoing numbers, and old antifraud cards are dropped once

Stop `app` before this update. There is no migration. Parser version 7 deletes every syslog card on the first turn, then marks the end of the newest syslog file and does not read the archive. Checkpoints from version 6 are deleted and their JSON is not read. `smg-syslog` keeps writing. The Parking journal is not deleted. The previous process still writes version-6 cards; if it is running when the cards are deleted, it writes them back. Keep one `app` replica.

The wipe runs in the new process, about five seconds after it starts, not in `migrate`. A CDR `VACUUM FULL` that is already running postpones that pass until the next tick. The delete is one statement, so the SMG pages can wait on it. A dashboard read in those first seconds can keep the old sent-request count for up to a minute. After the wipe the count is zero.

Calls already stored stay in the CDR list. Their antifraud column becomes «Нет данных», the panel says «Трассы нет.», and the five delay cells stay empty. Bytes before the mark are not read. A card is assembled only when the bytes after the mark contain the antifraud start and a real tag. A release echo alone still does not open a card. The old assembler's open calls are not carried over. Bytes appended after the mark, and later slots, are read as before. Rolling back to v1.166.0 deletes the cards again and does not restore them.

The call panel heading is «А выход» → «Б выход». A blank side falls back to «А вход» or «Б вход». A separator sits between the antifraud summary and the syslog text.

«Трафик SMG» drops «Тип входа» and «Тип выхода». «Вход» and «Выход» stay. The full dump still has those two fields as «Тип вызывающего» and «Тип вызываемого», and the traffic workbook keeps them in the tail under those names. A saved filter on either dropped column still applies; its chip shows the field key until it is removed.

Both SMG tables, after «Статус АнтиФрод», show «1 Dev», «1 Prod», «2 Dev», «2 Prod», and «Parking». The number is the `in N ms` from the card, the same milliseconds the summary already prints. `Time [a:b]` is not used. A measured zero stays `0`. Several replies from one server on one side are joined with a comma. Parking is one cell for either side. No card, two cards, a timeout, and an unknown address leave the cell empty. The columns are not stored and have no filter menu. They fill only for calls assembled after this deploy.

## v1.166.0 — Parking connection settings and the АнтиФрод load clock

Stop `app` before this update so both migrations finish before the new process starts. `20261021160000_radius_ingest_age` adds the load-clock columns on the one ingest row. `20261021170000_parking_target` adds the host, username, log path, and the path the cursor belongs to. Neither rewrites `radius_calls`. Syslog cards are not deleted. `smg-syslog` keeps writing. Do not change the log server.

Settings → «Доступ к Parking» stores the host, SSH user, private key, and log path. Port 22 and the host-key fingerprint stay in code. A saved key starts one read immediately, then the existing minute timer continues. The page says the key is missing until a key is stored, and «Идёт первая загрузка» until the first pass stores bytes. The clock stamps once at the end of a pass. A pass that ends before the first stored byte, a CDR `VACUUM FULL` pause, and a missing key do not move it.

## v1.165.0 — АнтиФрод reads the Parking Access-Request journal

Stop `app` before this update so `migrate` creates the new tables before the app starts. The migration adds `parking_ssh_secrets`, `radius_ingest_states`, `radius_ingest_gaps`, and `radius_calls`. It does not rewrite CDR rows and does not delete syslog cards. `smg-syslog` keeps writing. Do not change anything on `parking.finenumbers.com`.

«АнтиФрод» sits in the SMG navigation between «Данные SMG» and «Архивы Syslog». The table is the Access-Request journal from `/var/log/freeradius/calls.log`. It is not a timeout verdict. The first read starts at byte 0. Identical requests stay, because the key is the file generation and the byte offset. A record split across a read, a bad header, and an unfinished tail are stored. A replaced or shortened file records a gap for the bytes that were not read. The month filter is display only. Rows without a date and the gap list stay visible on every month.

The reader runs in the `app` process, every 60 seconds, and pauses while CDR `VACUUM FULL` is running. The page stays available during that pause. The parking key is uploaded once in Settings after deploy. Until that ciphertext exists, the reader does nothing. The app container needs outbound TCP 22 to `parking.finenumbers.com`. The host, user, port, path, and the two read commands are fixed in code.

## v1.164.0 — A call released before SIP keeps its antifraud card, and the panel reads the exchange

There is no migration. Do not stop `app` for this update. Parser version stays 6. The archive is not reread. Syslog cards are not deleted. `smg-syslog` keeps writing.

A call released before `Set UniqueTag` gets a card when the bytes read after the mark contain the antifraud start (`Set Antifraud RADIUS-profile` or `Accs-Request for Antifraud`) and a real tag (`h323-conf-id` or `unique tag:`). A release echo alone still does not open a card. A span the reader already dropped does not come back. The floor is not moved.

A request id left behind when the gateway sends the next id on the same side does not keep the card on «Ожидание АнтиФрода», and an accept after that timeout is «Пропущен на входе» / «Повтор на входе». `Retries are exhausted` still does not finish the group by itself. `srv-retries exhausted` is unchanged. An Access-Reject that releases the call is «Заблокирован на входе» once every earlier id on that side has been left behind.

The trace drain recomputes stored `af_category` and `af_status` from the card text, in batches of 200, and does not read the archive. It does not overwrite a card saved again during the batch. After one full pass it stops until the label revision changes. The sheet classifies the open card from its text, so the panel matches the new labels before the batch reaches that row. Table filters keep using the stored columns.

An exchange that crosses a ten-minute slot stays one card. The earlier slot stays first. A gzip replay does not repeat a line.

`RADIUS: process modifiers` stays in the card. Other `ModTable` lines stay out. The reply digest is kept when it belongs to the request id that was just sent, including a later id on the same call. A digest whose id is shared by two calls is still dropped. A late digest for an id that has not yet been replaced is still kept.

The call panel shows a summary above the syslog: the antifraud result, the status, and each server that was sent a request, with its answer. The shared secret stays in the syslog text and stays out of the summary. The syslog text uses a monospace font so the `=` column lines up. The heading stays as it is. «В syslog звонок ещё не закрыт» stays on an open card.

## v1.163.0 — SMG time sort stays on the start stamp, and a syslog migration does not rate the journal

There is no migration. Do not stop `app` for this update. Stored CDR rows stay as they are. Syslog cards stay.

«Трафик SMG»: «Дата» is only a filter. The chevron is on «Время». It still orders by the start stamp, then the row id: off, then descending, then ascending, then back to disconnect order. The first click reloads the list, because the default order is disconnect time. The status poll, the next page, a month change, and a phone search keep that order. Changing the gateway still clears it. Export uses the same order. The full dump has no chevron. Menus still omit the column being opened and still apply the other filters, the phone search, the gateway, and the month. Sort is not sent to a menu.

Phone search still matches the four stored numbers. The yellow mark is only on «А выход», «Б выход», and «Переадресация». «А вход» and «Б вход» stay plain. «А выход» and «Б выход» stay medium weight.

`migrate` scans `cdr_records` for tariffs only when an applied migration is one whose SQL names `scripts/cdr-tariff-backfill.mjs`, and only when `rateGeneration` is not already ahead of `ratedGeneration`. `20261021021000_smg_trace_labels` does neither pass. A generation gap is still filled by the app job after `app` is up. That job and the blocking script set `statement_timeout` and `lock_timeout` to 0 on their own session. The application pool keeps its 5 second lock timeout. A quiet deploy still does not read the journal.

## v1.162.0 — The nav names the SMG dump and the syslog archive

There is no migration. Do not stop `app` for this update. Stored rows stay as they are. Syslog cards stay.

The navigation panel shows «Данные SMG» where it showed «Звонки на SMG», and «Архивы Syslog» where it showed «Syslog». Page headings, Excel sheet and file names, dashboard cards, and the postponed-file line stay on the old names.

## v1.161.0 — SMG traffic filters the start day, the redirect number, and the stored antifraud label

Stop `app` before this update. `migrate` adds nullable `af_category` and `af_status` on `smg_call_traces`. It does not rewrite CDR rows and does not delete syslog cards. Parser version stays 6. The archive is not reread. `smg-syslog` keeps writing.

An old process that saves a card after the backfill has filled its label leaves that label stale: the backfill only selects rows whose category is still null. Stop `app`, let `migrate` finish, then start the new app. The trace drain fills null labels in batches of 200. Every later save writes both columns. A future classifier change does not rewrite old cards by itself.

«Трафик SMG» filters «Дата», «Переадресация», «АнтиФрод», and «Статус АнтиФрод». The menus search each other. The day is the start day shown in the cell. The menu stores `YYYY-MM-DD` and the chip shows `DD.MM.YYYY`. A call that starts last month and disconnects in the selected month stays in this month and in its start day. Month membership stays the disconnect time. «Переадресация» is the trimmed outgoing number when it is not blank, otherwise the trimmed incoming number. Two cards on one call stay «Разбор не сошёлся» / «Неизвестно». A row with no card is «Нет данных» / «Неизвестно». While a label is still null, the list and the menu classify that row on read and do not write it.

The chevron on «Дата» orders by the start stamp, then the row id: off, then descending, then ascending, then back to disconnect order. The status poll keeps that order. Export counts and orders the same rows the table shows. The full dump does not send the sort and stays in disconnect order. «А выход» and «Б выход» stay medium weight. «А вход» and «Б вход» do not. Phone search still highlights all four numbers.

## v1.160.0 — Syslog bytes are read in order, and old antifraud cards are dropped once

Stop `app` before this update. There is no migration. Parser version 6 deletes every syslog card on the first turn, then marks the end of the newest syslog file and does not read the archive. Checkpoints from version 5 are deleted and their JSON is not read. `smg-syslog` keeps writing. The previous process still writes version-5 cards; if it is running when the cards are deleted, it writes them back.

Calls already stored stay in the CDR list. Their antifraud column becomes «Нет данных» and stays there. A call that was already in progress at the update does not get a card: a release-line `unique tag:` without `Set UniqueTag` in the bytes read after the mark is not saved. A call that starts after the mark does.

The reader does not open the next ten-minute file until the current one is finished. While the file is still raw, only complete lines move the offset. When the receiver gzips that file, the pass restores the assembler snapshot from before the file's first byte and reads the gzip from the start, so a tail written after the last tick is kept in order and is not applied twice. The file that was already open at the update has no snapshot. Its raw prefix checksum is stored on the seed tick. The gzip tail is applied only when that prefix matches. A mismatch leaves the slot held and logs `smg.trace.gzip_identity`. A gzip whose size cannot be read is not closed.

A saved card is never replaced by text that drops a line. An earlier slot stays before a later one. A shorter sealed span does not close a longer open card.

An Access-Reject whose digest the gateway discarded (`Silent ignore`) is not a verdict. `Accs-Reply [reject]` is. `RADIUS: release call` with `Cause[timeout]` and `RestrictOut[no restrict]` does not count as an antifraud release. `srv-retries exhausted` is not «Ожидание АнтиФрода». A call with a discarded incoming reject, a timeout that continued, and an outgoing reject the gateway did not apply is «Отказ на выходе не применён» / «Повтор на обоих шагах» while the card is open and after it closes. A digest mismatch that the gateway still calls a valid reply stays a reject. A bare `RADIUS: release call` stays «Снят без ответа сервера».

## v1.159.0 — An open call with both antifraud stages off is «Не отправлялся»

There is no migration. Do not stop `app` for this update. Parser version stays 5. Syslog cards stay. `smg-syslog` keeps writing.

An open card becomes «Не отправлялся» / «Не было запроса» when the text already has a post-route `RREQ 4` and an `RREQ 5`, every one of those lines is `USE_AF 0, SD 0, OS 0`, and the card has no `USE_AF 1` and no sent `Request ID`. Trunk `0(ext)` is a chosen trunk. The pre-route line with outgoing TG `-1(loc)` does not decide. One stage alone stays «Ожидание АнтиФрода». Another `RREQ` on a chosen trunk keeps the card waiting. A mismatched card stays «Ожидание» until it closes, then «Разбор не сошёлся».

A call that is still inside the scheme is unchanged. A sent request without a verdict stays «Ожидание». `ignore for not antifraud` after a valid reply stays «Пропущен». A closed card with only the pre-route `USE_AF 0` line stays «Не отправлялся». A finished card with no antifraud lines stays «Не проверялся».

The label is computed on read. The next list or xlsx load moves open calls that already have both stages off out of «Ожидание АнтиФрода». If a later line adds `USE_AF 1` or a sent request, the next read drops «Не отправлялся». «В syslog звонок ещё не закрыт» stays until the span is sealed.

## v1.158.0 — Digit exceptions are editable, and * or # is always an error

Stop is the normal stack update. `migrate` adds `dial_exceptions`, replaces `cdr_tariff_length_mismatch`, and moves `rateGeneration` ahead of `ratedGeneration`. It does not walk `cdr_records`. The app then runs the same tariff job a file upload runs. A later redeploy that applies no migration does not read the journal. Syslog cards stay. Do not stop `app` beyond the normal stack update.

«Исключения» sits under «Тарификация». The page lists digit ABC codes only. The seed is `887`, `889`, `83`, `89`, `0`. Adding or deleting a code queues the same job. The longest code wins: ABC `89` does not cover a number on `889`, and ABC `7` does not cover a number on an exception `79`. An empty list turns that branch off. The 7 / 11 rule and the 10–15 window stay.

An outgoing B-number with a known side A that contains `*` or `#` anywhere is «Ошибка» / «Проверить». No tariff ABC saves it, and deleting every exception does not turn the rule off. Those symbols are not rows on the page. Redirect, check, disconnect codes, and incoming calls stay as they are. A redirect to `*` stays «Редирект».

Until the job finishes, stored rows keep the previous category and charge. A new call uses the new function at once. `880` and `33` stay as they are unless someone adds that ABC.

## v1.157.0 — Uncovered closed dial prefixes are «Ошибка»

Stop is the normal stack update: `migrate` replaces `cdr_tariff_length_mismatch`, then the tariff backfill rewrites stored category, type, direction, and charge before `app` starts. Syslog cards stay. Do not stop `app` beyond the normal stack update. Category and type CASE text is unchanged; they already call that function.

An outgoing B-number with a known side A that starts with `0`, `83`, `89`, `887`, `889`, or `*` is «Ошибка» / «Проверить» unless the tariff has an ABC that itself starts with that same prefix, is a prefix of the number, and accepts the length. A shorter code does not cover it: ABC `8` with an empty cell does not save `83`, `887`, or `889`. An empty cell and a list `12/13` apply only on a row that starts with the closed prefix. A number that starts with `*` is always an error: the ABC parser accepts digits only.

A number that starts with `880` or `33` stays international with an empty direction when no ABC covers it. Redirect, check, disconnect codes, and incoming calls stay as they are. A redirect to `*` stays «Редирект». The 7 / 11 rule is unchanged.

The backfill clears direction and charge only when such a number was rated by a shorter ABC that does not start with the closed prefix. A row `8301` whose length fits keeps the direction and the charge. An ABC exactly `0`, `83`, `89`, `887`, or `889` with an empty cell covers every admitted number on that prefix.

## v1.156.0 — Uncovered dialed lengths are «Ошибка», and a cell may list several

Stop is the normal stack update: `migrate` replaces `digitLength` with text `digitLengths`, replaces `cdr_rate_call`, `cdr_tariff_direction`, `cdr_call_category`, and `cdr_call_type`, then the tariff backfill rewrites stored category, type, direction, and charge before `app` starts. Syslog cards stay. Do not start the old app against the new schema.

Every number and every ABC that starts with `7` is 11 digits. The length cell on such a row is ignored, and the table shows 11. Rows that are not `73`, `74`, `78`, or `79` stay bold. A number on `7` that is not 11 digits stays «Ошибка» / «Проверить». An 11-digit number on `7` with no ABC on `7` in the loaded tariff becomes «Ошибка» / «Проверить» as well, including when the tariff table is empty. A catch-all ABC `7` covers every such number.

For any other ABC, an empty cell still matches every admitted length (10–15). One number matches that length. Text `12/13` matches either length; set the Excel cell to text before typing the slash, or Excel stores a date and the row is rejected. A shorter ABC with an empty cell still accepts a length the longer row does not list.

The column swap does not widen a stored `12` into `12/13`. In the current file Belarus is a single 12, so a 13-digit `375` number becomes «Ошибка» / «Проверить» on this backfill. Upload a file whose cell is the text `12/13` after the app is up: that import runs the same pass again, the call returns to «Международный», and it receives a charge. Uploading the file unchanged leaves the single 12.

## v1.155.0 — International tariff rows carry a digit length

Stop is the normal stack update: `migrate` adds `digitLength` on `tariff_rates`, replaces `cdr_rate_call` and `cdr_tariff_direction`, then the tariff backfill rewrites stored direction and charge before `app` starts. Syslog cards stay.

«Тарификация» and the XLSX now have «Разрядность» between ABC and «Цена». A file without that column does not replace the snapshot. An empty cell stores no length. ABC `73`, `74`, `78`, and `79` ignore the cell and match only an 11-digit number; the table shows 11. Every other row is bold. A filled cell must be a whole number from 10 to 15, and not shorter than the ABC.

A B-number still has to be 10–15 digits, and a number that starts with `7` still has to be 11, or the call stays «Ошибка» / «Проверить». Inside that window, a non-Russian row matches its length, or any admitted length when the cell is empty. The longest matching ABC wins. Upload the new file after the app is up: an international code already stored with an empty length matches every admitted length until that import.

## v1.154.0 — The month table lines up Syslog, and dashboard charts show eight clock times

There is no migration. Do not stop `app` for this update. Stored rows stay as they are.

In «Хранение данных» the Syslog column is the same width as Звонки, Секунды, and Минуты. The header line between Минуты and Syslog is visible. A longer byte string widens those seven columns together; the word Syslog does not.

Both dashboard call charts label the horizontal axis with eight UTC times, `HH:MM`. The day chart reads `00:00`, `03:00`, `06:00`, `09:00`, `12:00`, `15:00`, `18:00`, `21:00`. The two-hour chart steps fifteen minutes from the start of its window. The last eighth of each chart stays unlabeled.

## v1.153.0 — Month deletion removes the matched antifraud cards and the syslog archives

There is no migration. Do not stop `app` for this update. `smg-syslog` keeps writing. Ten-minute syslog slots stay as they are.

«Хранение данных» counts a month as CDR calls, SMG calls, and that month's syslog archives. The table has a Syslog column of saved slot bytes, and the same sum sits under the CDR and SMG totals. A month that only has archives, including a partial with no finished slot, can be the oldest month the button offers. The current UTC month stays on the table and cannot be deleted. The confirm dialog names the antifraud cards and the syslog size.

One deletion runs in this order: CDR calls, antifraud cards of the SMG calls that leave with this month, those SMG calls, the month's syslog directories, then jobs and audit whose timestamps fall in that UTC month. A card whose tag still belongs to an SMG call outside the month stays. Trace checkpoints stay. The node list, the reception switch, and the device directory stay. A symlink is unlinked and not followed. Postgres disk comes back from «Сжать базу».

If the server restarts after the CDR calls of that month are already gone, the next start continues with the cards, the SMG calls, the syslog archives, then jobs and audit. A purge already running on v1.152.0, without these stages, keeps the old one-line progress until it ends.

An archive is the UTC month the bytes arrived, and an SMG call is its disconnect day. A call that crosses that boundary can leave its archive in the neighboring month.

## v1.152.0 — Show the antifraud result before the call ends, and drop the old cards once

Stop `app` before this update. There is no migration. Parser version 5 deletes every syslog card on the first turn, including a gateway that no longer has a directory, then marks the end of the newest syslog file and does not read the archive. Checkpoints from an older parser are deleted and their JSON is not read. `smg-syslog` keeps writing. The previous process still writes version-4 cards; if it is running when the cards are deleted, it writes them back.

Existing CDR rows stay. Their antifraud column is «Нет данных» and the panel says «Трассы нет.» A call whose UniqueTag was only in the bytes before the mark does not get a card. A call that starts afterwards does.

An open card shows the antifraud result once every sent request already has a verdict. «Ожидание АнтиФрода» and «Неизвестно» stay when no request was sent, or when a sent request still has no verdict. A reject with no release line is «Отказ не применён» while the card is open, and becomes «Заблокирован» when the release line is in the text. «Не проверялся» and «Не отправлялся» still wait until the card is sealed. The sheet still says «В syslog звонок ещё не закрыт» until the release line and the next ten-minute slot, or for four hours when the call never ends.

## v1.151.0 — Publish the session export and the bounded syslog count

There is no migration. Stored calls and syslog cards stay as they are. Do not stop `app` for this update.

v1.150.0 did not publish an image. This release is that same behavior. «Сохранить данные» on «Трафик SMG» and «Звонки на SMG» still starts from a signed-in browser. A machine API key is refused on the start, the status, and the download. The one-at-a-time build is unchanged.

The syslog card still counts sent `Request ID` lines in the stored card text. That read is limited to 8 seconds, inside its own transaction, so the limit does not stay on the connection. A timeout or a database error leaves «…» and is not remembered; the next refresh tries again. A real zero stays zero. The match is case-insensitive, the same way the call card reads those lines. Vacuum still skips the count.

## v1.150.0 — SMG export stays on the session, and the syslog card cannot stall the dashboard

There is no migration. Stored calls and syslog cards stay as they are. Do not stop `app` for this update.

«Сохранить данные» on «Трафик SMG» and «Звонки на SMG» still starts from a signed-in browser. A machine API key is refused on the start, the status, and the download. The one-at-a-time build is unchanged.

The syslog card still counts sent `Request ID` lines in the stored card text. That read is limited to 8 seconds, inside its own transaction, so the limit does not stay on the connection. A timeout or a database error leaves «…» and is not remembered; the next refresh tries again. A real zero stays zero. The match is case-insensitive, the same way the call card reads those lines. Vacuum still skips the count.

## v1.149.0 — Unused helpers are removed

There is no migration. Stored calls, syslog cards, exports, and screens stay as they are. If v1.148.0 is already running, do not stop `app` for this update.

Nothing called the RADIUS code label, the unused SMG summary phone-column check, or the unused syslog secret redactor. Those helpers are gone. Passwords and the RADIUS shared secret stay on the card. The audit log still shows the old SMG FTP labels. New events of that kind are not written.

## v1.148.0 — SMG antifraud card is the raw syslog exchange

Stop `app` before this update. There is no migration. Parser version 4 deletes the gateway's checkpoints, and deletes its call cards when that gateway has no version-4 live mark. The first turn then marks the end of the newest syslog file and does not read the archive. Existing CDR rows stay «Нет данных» until a new call is assembled. `smg-syslog` keeps writing. The previous process still writes version-3 cards; if it is running when the cards are deleted, it writes them back.

The card is the AntiFraud exchange of that call, as printed, with only the syslog prefix removed. Passwords and the RADIUS shared secret stay. A card that is still collecting stays «Ожидание АнтиФрода» and «Неизвестно» through the release line and the next ten-minute slot, or for four hours when the call never ends. A finished card with no AntiFraud lines is «Не проверялся». Two cards for one tag stay «Разбор не сошёлся».

«АнтиФрод» then names what happened: «Не отправлялся», «Запрос не ушёл», «Пропущен», «Пропущен на входе», «Пропущен на выходе», «Заблокирован на входе», «Заблокирован на выходе», «Отказ на входе не применён», «Отказ на выходе не применён», «Отказ на обоих шагах не применён», «Нет ответа сервера», «Снят без ответа сервера». «Статус АнтиФрод» is «Не было запроса», «Не тип number», «Нет ответа», «С первой попытки», «Повтор на входе», «Повтор на выходе», or «Повтор на обоих шагах». A saved column filter that used an older label matches nothing.

The panel shows that text as written. The dashboard counts sent `Request ID` lines in the text and starts again from zero after the wipe.

## v1.147.0 — SMG calls show the Griffin antifraud result

«Трафик SMG» and «Звонки на SMG» each gain «АнтиФрод» and «Статус АнтиФрод». The values are read from the syslog card for that UniqueTag. They are not stored on the CDR row, and they are not taken from the Q.850 cause. A row with no finished card says «Нет данных» and «Неизвестно», including a card that is still open. Two cards for one tag are not chosen between.

«АнтиФрод» is what the gateway did with the Griffin Custom exchange. «Статус АнтиФрод» is whether the reply came on the first try. A resend that then gets Access-Reject stays «Заблокирован на входе» with status «Повтор на входе». An outgoing reply the gateway discards is not treated as a missing reply. `save_call` or `check_call` does not hide a block; the status says «Не тип number».

The xlsx files carry the same two columns. There is no new migration. A SIP «Call rejected» without the RADIUS release line is no longer stored as an antifraud release.

## v1.146.0 — SMG trace cards follow new syslog only

Stop `app` before this update. The migration empties `smg_call_traces` and `smg_trace_checkpoints`. The previous process still reads the archive; if it is running when those tables are emptied, it writes the old cards back. `smg-syslog` keeps writing while `app` is stopped. The first turn of the new process marks the open log at its size then, so those minutes are not assembled.

The pass does not open a syslog file that was already on disk. Bytes appended after the mark, and slots that appear later, are assembled. A call whose UniqueTag was already in the old bytes does not get a card. A call that starts afterwards does.

The card is stored by UniqueTag and is not written into the CDR row. The CDR file can arrive a minute later, an hour later, or after a stalled upload. Opening the call finds the card.

A call stays in the assembler until `Release time-stamp` or `Call rejected`, and through the next ten-minute slot. An hour-long call keeps the same card. A call with neither line leaves after four hours of slot time; the card already written stays. «В syslog звонок ещё не закрыт» stays up until that end.

A restart continues from the stored mark and does not walk older directories. One chunk per gateway per turn. A gzip that replaces a raw log already read to the end is not opened. A gzip that still holds bytes past the last read is read from that byte. A slot that was already gzip at the mark stays unread, including when a raw log is later merged in front of it.

Parser version 3. A foreign mark is deleted without reading its JSON. Cards are deleted only when that gateway does not yet have a version-3 mark.

## v1.145.0 — The trace pass no longer takes the site down

The app process died when it loaded every stored trace mark for a gateway into memory. Those marks from the first pass were large enough to exhaust the heap. The process exits, and the proxy answers 502 until it starts again and dies on the same read.

The pass now lists marks without their JSON. Marks from the first pass are deleted by a query. Call cards already written stay. Only the newest archive mark keeps the working state. Each scheduler turn reads at most one file per gateway, so Kazan, MTS, Fixer and Moscow all move. The newest day is written to cards first and is not marked finished for the archive. The archive reads that day again when it gets there and replaces the card with the full call.

## v1.144.0 — SMG export stays off the page, and the dashboard reads closer

«Сохранить данные» on «Трафик SMG» and «Звонки на SMG» answers at once. The workbook is built in the background, one at a time, and the browser downloads the finished file. The page is not held silent until ExcelJS finishes the month. Other downloads keep their temporary file address long enough for the browser to start saving.

Dashboard charts use five whole scale lines. The day chart marks the two hours of the chart below it with dashed lines. The Syslog card shows stored volume and stored antifraud attempts. «Звонки на SMG» shows this month's calls and billable minutes. Disk, unknown-address, and inbox warnings stay on the alert strip.

## v1.143.0 — SMG calls and traffic save to xlsx

«Трафик SMG» and «Звонки на SMG» each have «Сохранить данные» in the heading row, beside the load-age chip. The file is the current month, gateway, phone search, and column filters, in the same order as the table.

The calls file is every stored CDR column. The traffic file starts with the short table, including the displayed date and time, then the remaining fields: the gateway, the full timestamps, UniqueTag, the RADIUS session id, Global Callref, addresses, and SIP Call-IDs. A phone stays text. A value that would be an Excel formula is prefixed. One save runs at a time. There is no new migration and no job row.

## v1.142.0 — The syslog pass finishes a busy gateway

The first pass kept every closed call in memory and wrote that whole set again after every ten-minute file. On a busy gateway it did not reach the calls from the previous day, so the panel stayed on «Трассы нет.»

A file now writes only the calls it changed. A call that has not echoed stays open, with its unanswered RADIUS id, until a later file continues it. A call that echoed stays for one more file, so a release on the other side of a gzip boundary is kept, and then leaves the pass. Cards already written stay in the database. The panel text is unchanged. The pass still does not appear under «Задачи» or «Аудит»; the app log has one line per file with the gateway, the file, how many cards were written, and how many calls are still open.

No new migration. Parser version 2 discards the checkpoint left by the first pass and reads the files that are still on disk again.

## v1.141.0 — An SMG call opens its syslog card

A row on «Трафик SMG» and «Звонки на SMG» opens a wide panel on the right. The heading is the calling and called numbers and the setup time from that CDR row. The panel always opens. When syslog has no card, it says so. When two cards match, it shows neither.

The card is not written into the CDR row. A separate pass reads the gzip buckets already stored for each gateway, including the file that is still open, and writes five blocks: antifraud RADIUS, signalling, number and route changes, per-port times, and media. The pass is not the CDR import and not the UDP receiver. One pass runs at a time. After a syslog file is deleted, the card remains.

The call is the gateway address plus UniqueTag, with spaces removed. An empty tag and an all-zero session id are not keys. The answer-leg session id is a field of that leg. A click finds the card by the row's UniqueTag or accounting session id. A different number does not hide the card. The node identifier is not compared. The same tag on two gateways is left unresolved.

Access-Reject is the packet code, the reply text, and the gateway release, as printed. The outgoing leg is not invented when the gateway did not send it. USE_AF 0 is a check that sent no packet. The RADIUS password and the server shared secret are not stored.

Migration: `smg_call_traces` and `smg_trace_checkpoints`.

## v1.140.0 — SMG calls have a short working table

«Трафик SMG» sits in the SMG menu before «Звонки на SMG». It reads the same gateway CDR. The month, the gateway, and the phone search are unchanged. There is no new table and no migration.

Дата and Время are the call start (`setupTime`), the same role as `cdr_date` on phone traffic. Ответ is the connect clock, or a dash when the gateway left it empty. Отбой is the disconnect clock. The list is still ordered by disconnect time, and the month is still the disconnect month. A call that crosses midnight can show a start date from the previous day. Clocks are the stored digits, with no timezone shift. When the start day is missing or the other stamp falls on another day, that cell keeps the date.

The working columns are the four numbers, the redirecting number sent onward (or the incoming one when the outgoing one is empty), seconds as stored, billable minutes with the same 3-second grace as the SMG month total, the trunk type and name on each leg, the Q.850 cause, the release status, and the release side. Those codes stay as the gateway wrote them. IP addresses, Call-IDs, CIC, E1, NAI, and recording paths stay on the full dump.

Seconds, minutes, the clocks, and the redirect number have no facet menu. The day has none either: the indexed day is the disconnect day, and a filter under Дата would select a different day. The full dump still facets every CDR column except the gateway, which is the menu above the table.

A postponed file is one line on the short table, with the file name and the error. Retry and download stay on «Звонки на SMG». The dashboard card still opens the full dump.

There is no new migration.

## v1.139.0 — The Dashboard names the platform and switches call charts

The home heading and the browser title are «Finenumbers OSS Platform». The browser title is the site title, so the other pages use it too.

The heading row has the same compact dropdown as the month lists. It chooses which calls the two charts draw. Opening the page selects «Телефонный трафик». The choice is not stored in the address. The list appears only when the signed-in user may see the charts.

«Телефонный трафик» is the current concurrent-call chart: one softswitch CDR row, no category filter. The other four concurrency choices use that same sweep, the same green line, and the same blue last hour:

- «Клиентский трафик» is incoming or outgoing with status «Успешный». Call type is not filtered, so a successful redirect is included. A successful call of zero duration is still omitted.
- «Фантомный трафик» is category «Фантомный».
- «Входящий паркинг» is incoming with status «Паркинг». Phantom stays on its own chart.
- «Исходящий паркинг» is outgoing with status «Паркинг», including a redirect onto parking.

The class is the stored category and status. The chart does not classify the row again. The five concurrency charts do not add up to each other.

«Ошибки звонков» counts rows of category «Ошибка» in the minute of `cdrAt`, including empty and zero duration. A quiet minute is zero. The line is red for the whole series, including the last hour and a short morning. The caption says that hour can still grow when CDR arrives. It is not a concurrency peak.

Each choice is read on its own, cached on its own for 60 seconds, and refused while the database is being compressed. A timeout leaves that choice empty and does not replace another choice with zeros. An unknown `series` does not read CDR. The day window and the rolling two hours are unchanged.

There is no new migration.

## v1.138.0 — The Dashboard charts two hours and this month's minutes

The lower chart is a rolling two hours, including the minute that is still open. Just after midnight it still reaches into the previous evening. Its title is «Предварительный трафик за два часа по закончившимся звонкам».

The day chart is titled «Телефонный трафик за» the UTC civil date of that series, with the weekday in Russian, for example «16.10.2026 (пятница)». Until the series arrives the title has no date.

The last 60 filled minutes of each chart are blue. A softswitch call lasts at most 3600 seconds, so that hour can still move when its CDR arrives. The split sits on the hour tick: the minute just before it can still move for less than a minute and stays green. The 24-hour safety cap on duration is unchanged. The extra database lookback is still only the first two hours after midnight, and it does not change the day series.

Both series still come from one CDR read, limited to 8 seconds, shared for 60 seconds, and refused while the database is being compressed. A timeout, an error, or compression leaves both charts empty with a short reason.

The registrations card no longer shows «Всего». Registered and unregistered are the only statuses, so that line was their sum.

The traffic card no longer shows «Во входящих» or «Отложено». A waiting folder and a postponed file still fail the badge and still raise a line. The card adds «Минуты, этот месяц»: the same billable minutes as storage, for the current UTC month. The sum does not delay the card snapshot. A fresh value is shown at once, a stale value stays while one recount runs, and a cold start shows «…» until the next refresh. A failure is remembered for 60 seconds and does not blank the call count. Compression does not start the sum.

There is no new migration.

## v1.137.0 — Card outlines sit inside the box

Dashboard cards were drawn with a 1px outer shadow. The scroll area under the heading clips that shadow, so the top edge and the outer sides of the row disappeared while the sides facing the gap stayed. The card outline is now a normal border, the same color as the other frames. Login uses that same border and keeps its shadow.

Keyboard focus on a dashboard card is drawn inside the link, so the scroll area does not cut the ring off the first or last card.

The sidebar width is a whole pixel at the default root size, so its right border is not painted between device pixels. Menu items are unchanged. Browser zoom can still put a 1px line on a fractional pixel.

There is no new migration.

## v1.136.0 — The Dashboard drops the groups card and scrolls under the heading

The home screen no longer draws «Входящие группы». A failed, never-successful, or stale groups sync still raises a line. Phone numbers and routing groups still take turns, so each is still allowed four export intervals, with a ten-minute floor. The dashboard no longer reads the stored group count.

The five remaining cards are registrations, phone numbers, traffic, SMG calls, and syslog. They sit in one row when the content area is wide enough to show those titles, and wrap on a narrower window instead of clipping «Телефонные номера» into «Телефонный трафик». Each cell keeps the badge, the counts, the age, and any note in full. The row is above the call charts.

The heading stays put. Alerts, the status row, and both charts scroll underneath it. The snapshot is still one response; nothing is loaded page by page. The 30-second refresh does not jump the scroll position.

There is no new migration.

## v1.135.0 — The Dashboard adds the last hour of concurrent calls

The call chart has a vertical scale. Moving across it shows the minute and how many sessions overlapped. The count is written out on its own line, so a narrow column cannot clip it off the time. A second chart underneath shows the same peak for the rolling last 60 minutes, including the minute that is still open. Just after midnight that hour reaches into the previous evening. Each chart has its own scale and its own maximum.

Both series come from one CDR read. It is still limited to 8 seconds, still shared for 60 seconds, and still refused while the database is being compressed. The extra lookback is at most 59 minutes and does not change the day series. A timeout, an error, or compression leaves both charts empty with a short reason.

There is no new migration.

## v1.134.0 — The Dashboard draws today's concurrent calls

The home screen shows a full-width chart of how many softswitch calls were active during each minute of the current day. The height is the peak overlap inside that minute, not the number of calls that started. One `cdr_records` row is one call. SMG CDR is not added.

The clock is the same civil time as the traffic tables: `cdrAt` and `elapsed_time`. Empty or zero duration is not drawn. A call longer than 24 hours is cut at 24 hours, and a call that started more than 24 hours before midnight is left out. The open minute is included. Minutes after it are left blank. A past minute with no calls is a real zero. A call that is still up carries its level through the minutes where nothing starts or ends.

The sweep stays in Postgres. The app receives at most one row per minute, then fills the quiet minutes. That statement is limited to 8 seconds and is not started while the database is being compressed. A timeout, an error, or compression shows an empty chart with a short reason, never a line of zeros. A successful read is reused for 60 seconds by every open tab. The card snapshot does not include the series and still refreshes on its own 30-second timer.

`GET /api/dashboard/calls` accepts a browser session only. Without `phones:read` it returns hidden and does not read CDR. The chart asks on its own every 60 seconds while the tab is visible.

There is no new migration.

## v1.133.0 — The Dashboard shows what needs attention

`/` still has no menu item. The logo and a fresh login land here. The screen now lists the feeds the signed-in user is allowed to see: SIP registrations, phone numbers, routing groups, softswitch CDR, SMG CDR, and SMG syslog.

A red line appears only when a switched-on loop has failed, has never succeeded, or is older than its own cadence. Registrations use two poll intervals, with a two-minute floor. Phone numbers and routing groups take turns, so each is allowed four export intervals, with a ten-minute floor. A running job is not called stale. A switched-off poll is a badge on its card, not an alarm. Unregistered SIP numbers stay on the card and do not raise a line.

CDR and SMG lines follow the same inbox rules as those pages: a purge hold is not poison, and a waiting folder is mentioned from the second ready file, not while an import is already running. Poison on the softswitch side links to «Сырые данные». Syslog uses the status file on the shared volume. A quiet receiver, a dead socket, low disk, or packets from unknown addresses are lines. The card does not walk the syslog tree.

The traffic card shows call counts for the current UTC month. During database compression that number is the last cached count, or a blank with the same compression sentence the other CDR pages use. It is never a fabricated zero. Minutes, SMG month totals, and the VoIPmonitor queue are not on this screen.

`GET /api/dashboard` accepts a browser session only. Machine API keys are rejected. One short in-memory snapshot is shared by open tabs; the page asks again every 30 seconds while it is visible. A user with no module permissions still sees the heading and nothing else.

There is no new migration.

## v1.132.0 — The site root is an empty Dashboard

`/` no longer redirects to Registrations. It shows a Dashboard heading and nothing else. There is no menu item for it. The logo in the navigation panel opens this screen. After login, the default destination is `/`. An explicit safe `next` path is unchanged. Registrations stay at `/regs`. A signed-in user with no module permissions sees this empty screen.

There is no new migration.

## v1.131.0 — Syslog download is a text link

In the syslog table, «Скачать» is the word itself. It uses the same dark semibold text as the stored-size figure above the table. The outline button is gone. The click still fetches that 10-minute file and shows an error on the page when the download fails. The column title is unchanged. A row without a file still has no word.

There is no new migration.

## v1.130.0 — The call tables name the last load, and syslog shows one gateway's stored size

«Телефонный трафик», «География звонков», «Операторы связи», «Сырые данные», and «Звонки на SMG» say «с последней загрузки: » above the table. The elapsed time stays bold and colored. «нет загрузок» is unchanged.

On the syslog page, under «Последние данные (UTC)», a line reads «Объем данных Syslog по узлу». The figure is the size of every saved 10-minute file for the selected gateway, the same kind of size as the «Объем» column. A raw log and its archive both count while a slot is still being appended. A partial archive, a hidden name, a symlink, and any other gateway do not. An empty gateway shows 0 Б. Until the first answer for that gateway arrives, the figure is «…». Changing the gateway clears it at once.

The number is taken from that gateway's directory and kept for 15 seconds, so the four-second refresh does not stat every file. After 15 seconds the previous figure stays on screen while one walk replaces it. Deleting months, or removing the gateway directory, drops the cached figure immediately. A walk that had already started cannot put the old total back.

There is no new migration.

## v1.129.0 — SMG syslog is one cascade, and deleting a gateway removes its files

The syslog page lists one gateway at a time. The table is a cascade: a black cell is the chosen year, month, day or hour, and every column to the right shows only intervals that exist for that choice. Clicking a cell keeps the choice to its left and selects the latest existing value in each column to its right. The minute column lists the 10-minute files and is not itself a choice. Opening the page, changing the gateway, or reloading the page selects the latest year, month, day and hour. Every four seconds the same choice is read again, so sizes and the open interval move without jumping the black cells. Each column is only as wide as its widest cell, including the header. Download still fetches that one 10-minute interval.

«Удаление данных до» removes that gateway's files strictly before a complete month. The current UTC month is not in the list. The chosen month and anything newer stay. The operator confirms first. Only an administrator sees the row. A repeated request for the same boundary deletes nothing further.

Deleting a gateway in Settings now removes its directory as well as the database row. The request waits for the receiver to drop the address, then deletes the directory, then checks once more for a datagram that was already queued. A symlink is removed as a link and its target is left alone. Other gateways, `.status.json` and `.volume-reset` stay. If the directory is still there, Settings keeps a retry for that address. A Docker bridge directory is not removed by this button. Gateways deleted by an older release are not swept.

The column titles in Settings → «Syslog — SMG» are centered.

There is no new migration.

## v1.128.0 — A failed month delete keeps what it already removed

A month delete that has already committed a batch keeps that month held when a later batch fails. The inbox does not put those calls back while this process stays up. A failure before any batch still releases the files. A later failure that has not removed a batch of its own leaves that hold in place. Success releases it. A process restart still releases held files.

While the database is being compressed, «Телефонный трафик», «География звонков», «Операторы связи», «Сырые данные», «Статистика», and «Детализация» do not query those tables. They show the same message as the API. An open traffic tab loads the list once that compression status succeeds. Statistics and detail wait for a reload.

After the syslog socket dies and privileges have been dropped, the process writes the datagrams it already has, then exits so the container can bind port 514 again. A socket error during shutdown does not exit early. Shutdown under a steady stream waits at most five seconds before it closes the socket and syncs. A quiet shutdown still finishes at once. When a slot has both a raw log and an archive, the listed size is the sum of the two files.

A VoIPmonitor row parked for a retryable miss is due after the backoff for its own attempt count. An SMG import that stops without a terminal status is marked failed.

There is no new migration.

## v1.127.0 — Each new SMG syslog datagram is one line, and the volume is cleared once

The first start of this receiver deletes every file and directory in the syslog volume, then writes `.volume-reset`. A later start of this same release leaves the new files in place. The gateway list and the reception switch stay in the database. The socket opens only after that marker is on disk. If the delete fails, the process exits and does not listen.

A new datagram is stored in full, in arrival order. When it does not already end in a line feed, one line feed is written after it. A datagram that already ends in a line feed is not given a second one. Bytes inside the datagram are not changed. An empty datagram is still not stored.

A batch appended to a file that does not end in a line feed starts with one line feed, in the same write as the batch. A failed write truncates that whole write. When a closed archive and a new raw log are merged, or downloaded together, one line feed is inserted between them only if the archive does not already end in one.

There is no new migration.

## v1.126.0 — SMG syslog fsync no longer blocks the socket

The receiver writes and fsyncs each batch on the disk thread pool. The UDP socket keeps being read while that wait runs. Datagrams that arrive during the wait stay in memory, with no cap, and are appended in order after the batch has been synced. A failed write still truncates that batch and tries it again. A failed fsync still syncs the bytes already written and does not write them a second time.

On shutdown the process reads what the kernel has already queued, then closes the socket, then fsyncs. Datagrams still in flight after the socket closes are lost. A disk that stays slower than the arrival rate grows the process memory instead of the kernel drop counter. There is no new migration.

## v1.125.0 — IBM Plex Sans is stored with the app

The production image build downloads IBM Plex Sans from Google Fonts. Google sometimes answers with an address Turbopack cannot parse, and the image is not published. The four faces the UI uses (regular, medium, semibold, bold) now live in the repository under the SIL Open Font License. The build no longer contacts Google Fonts. Latin and Cyrillic stay in those files.

The v1.124.0 image was never published. This release is the one that also listens for SMG syslog on the host network. There is no new migration.

## v1.124.0 — SMG syslog listens on the host network

Every added gateway sends syslog to the same host address and UDP port 514. Docker's published port kept a socket in `dockerd`. A flow that stuck to that socket was discarded, while another gateway was still DNATed into the container. The receiver now listens on the host network, so each datagram takes the same path.

The process starts as root only to bind port 514, then becomes uid 1001 before it writes. New files stay readable by the app. Turning reception off keeps that socket open, because the unprivileged process cannot bind 514 again. Postgres is published only on `127.0.0.1:5432` for this process. It is not published on the public interface. The app and migrations still use the database service name.

A non-empty datagram from an added node is stored in full. There is no queue cap. An unknown address is still not stored. While the container is recreated, UDP has nowhere to go. After the new process is listening, conntrack entries for UDP 514 and 5514 have to be deleted, or they keep steering some gateways at the previous container. The host firewall has to allow UDP 514 from the SMG addresses into the host. The receiver still has no HTTP health check.

There is no new migration.

## v1.123.0 — Each SMG syslog node can carry an identifier

Settings → «Syslog — SMG» stores an identifier beside the display name. A new gateway requires one. A gateway already in the table may keep it empty until an operator sets it while renaming. The value is a lowercase variable: a letter, then letters, digits, or underscore, at most 32 characters. It is unique when set. Empty is stored as NULL, not as a blank string. The migration does not invent identifiers.

Renaming can change the name and the identifier. The address stays. Files stay in the directory of that address. The receiver still reads only the source IP. The identifier is not written into the syslog bytes and does not move folders. The syslog journal still lists devices by address and name.

The gateway list is a table. Each column is as wide as its longest cell. «Последний пакет (UTC)» shows the arrival time as `03:31:06 (15.10.2026)`. The page still reloads that cell every few seconds, and the settings response is not cached. After the receiver process starts again, the cell stays empty until the next datagram.

Migration: `20261015104600_smg_syslog_identifier`.

## v1.122.0 — Keep every SMG syslog datagram, in UTC, byte for byte

New syslog folders are UTC arrival time. The display timezone does not move them. A datagram accepted at 01:59 UTC and written at 02:05 UTC stays in hour 01. The bytes in the file are the UDP payload unchanged. An empty datagram is still not stored. Files already on disk are not rewritten and are not moved out of the hours they were given.

A packet from a registered gateway is always written. A packet whose source is the Docker bridge gateway (`172.x.0.1`) is written under that address too, instead of being counted and dropped. «Syslog» lists that folder as «Мост Docker». Settings keeps the red warning while any such packet has been seen, including when other gateways are already accepted. The folder mixes every gateway until `userland-proxy` is turned off. Any other unknown address is still only counted.

The registry read and gzip no longer stand in front of the write. A failed fsync is retried, and the next batch is still written. Gzip does not take a slot that still has queued datagrams or an open append. A gzip wait that does not finish removes only the partial archive. The raw log stays. The syslog database pool uses a 2 second `statement_timeout`. Status is rewritten every few seconds and includes the real UDP receive buffer. When the kernel clamped it below 16 MiB, Settings says so. The `smg-syslog` container is still not health-checked: a restart would drop whatever is not yet on disk.

«Последний пакет» is explicitly UTC. The folder trail names the selected month, day, and hour, and marks them UTC.

There is no new migration.

## v1.121.0 — Detail drops PSTN_*_OLD, and a missing geo row is not empty

«Детализация» counts long-distance only for `PSTN_*_LDC`. A stored call whose destination is `PSTN_*_OLD` leaves the long-distance columns. It does not move into local or external numbering. A client whose only outgoing calls used that name, and who has no incoming calls, drops off the table, including «МГ/МН». A client with other traffic keeps «МГ/МН». Statistics still shows that name as ordinary ТфОП. Stored calls are not rewritten.

On «Регистрации», the country, city, and provider filter and the visible cells read the geo cache once. A lookup IP with no cache row is not «(пусто)» and does not match a selected country, city, or provider. It stays in the unfiltered list with «—». A cache row with an empty country is still «(пусто)». An address that is not a lookup IP is unchanged. The list still asks for geo only for the current page and does not read the cache a second time. The registration poll still queues every address. The XLSX export is still the full table.

There is no new migration.

## v1.120.0 — A young SMG file waits without a job, and a bad API key does not hide the session

A file that is still inside the two-second settle window no longer waits for the next registration tick, and it does not start `smg.import` while it is young. The scheduler keeps one timer. When the file is ready, one import runs. An empty scan still turns the counter red. A file that is already ready is unchanged.

A scheduled phones or groups load moves to the other job only after the queue accepts it. A rejected enqueue retries the same job on the next tick. A manual run of both jobs at once is unchanged.

«Загрузить данные» on registrations, phones, and groups, and «Повторить импорт» on softswitch CDR, no longer report the previous success when the status read that should have captured the baseline failed. That read is tried once more before the job is queued. The first run, when nothing has finished yet, is unchanged.

An unrecognized `reg_` key falls through to a valid browser session. A valid key still wins over the cookie. A key that is over its own limit stays limited and does not become the session. Failed guesses are counted per IP, separately from login and from successful keys, and a blocked address is turned away before the key lookup unless a session is present. Permissions stored on a key are reduced to `regs:read` and `phones:read`. A key created in Settings is unchanged.

Deleting a month while the database is being compressed says to wait for that compression. The refusal itself is unchanged.

There is no new migration.

## v1.119.0 — A second SMG CDR banner is not a call

An Eltex upload can append another CDR into the same file: a banner, the 50- or 52-column header, then another banner and header. `20261014161954.cdr` is two empty sections and no calls. The second banner has no semicolons, so import counted it as a call shorter than the header and kept the file.

A line that is only `SMG1016M. CDR. File started at 'YYYYMMDDHHMMSS'` starts the next section. A line that is exactly the 50-column or 52-column header selects that section's columns. Calls after the second banner are loaded. A call row shorter than its header by more than one field is still rejected. A clean file with no calls is deleted, as before.

There is no new migration. The scheduler does not pick up a poisoned file. After deploy, «Повторить импорт» on «Звонки на SMG» clears `20261014161954.cdr`. Calls already stored stay. That empty pass turns the load counter yellow and starts it again.

## v1.118.0 — Save SMG syslog by source address

«Syslog» sits in the SMG block. Settings → «Syslog — SMG» adds each gateway by the IPv4 the UDP packet uses as its source, plus a name. A packet from any other address is not stored. Reception stays off until that switch is on.

A separate `smg-syslog` process binds UDP 5514. Docker publishes `${SYSLOG_PUBLISH_PORT:-514}/udp` to that port. The image health check on port 3000 is disabled for this process, so a quiet receiver is not restarted. The web process only reads the files.

Each accepted datagram is appended to the open 10-minute log and the batch already taken from the socket is synced before the next read. Folders are year, month, day, hour, and a 10-minute slot (`00` … `50`) in the display timezone. When the slot is in the past, the log becomes `50.log.gz`. The raw file is removed only after that archive is synced. The open slot downloads as text. A closed slot downloads as gzip.

The source address must still be the gateway address when it reaches the process. If Docker's userland proxy rewrites it to the bridge gateway, no registered node matches. See the deploy note.

Migration: `20261014180000_smg_syslog`.

## v1.117.0 — An open SMG upload and a held month stay intact

SMG import waits while FTP still has the file open. A file that changes during the read stays in the inbox, and that snapshot is not inserted. An empty file that later has bytes is read on the next pass.

A CDR or SMG file held for a month delete is imported after that delete finishes, including when the hold sentence sits inside a partial-load error. While that month is still being deleted, the file stays in the inbox.

VoIPmonitor decides a finished miss from the `miss_reason` field. Rows already parked at year 9999 whose reason is `assigned_elsewhere` or `fallback_ambiguous` return to the retry queue on the next start. A `call_id_not_in_index` miss stays parked.

There is no new migration.

## v1.116.0 — Unused code removed

Symbols that nothing called are gone. Screens, imports, FTP, month lists, call classification, and the VoIPmonitor result-cap check are unchanged. There is no new migration.

## v1.115.0 — Load counters hold while the feed stays quiet

The RTU and SMG load counters no longer return to zero when the next attempt is the same kind of miss. Another file with no calls leaves the yellow digits on the first empty file of that run. Another scan that finds no file leaves the red digits where they are and only keeps the color. A scan after a file that had calls turns the digits red without zeroing them. A file with calls always starts the counter over, including when the previous file also had calls. An empty file that arrives after a red scan starts a new yellow run. That split is remembered in the process; a restart keeps the digits on the run stored in job history instead of jumping to zero. There is no new migration.

## v1.114.0 — Storage totals and month columns line up

Settings → «Хранение данных» shows CDR and SMG totals in columns: calls, seconds, minutes, and table size. The month table groups «Звонки Satel RTU» and «Звонки Eltex SMG-1016M», each with calls, seconds, and minutes. The month column is as wide as the longest month name. The six number columns share the width of the largest figure. «Удаление» is as wide as the «Удалить» button, or as wide as the header when no month can be deleted. There is no new migration.

## v1.113.0 — SMG counter uses the same colors as softswitch CDR

«Звонки на SMG» keeps the same counter and the same reset rules. The digits are now green after a file that contained calls, yellow after a file with no calls, and red after a later scan that found neither a ready nor a young file in the SMG folder. Several files from different gateways share one counter. The gateway menu does not change it. One pass that takes any file with calls is green. A pass whose files have no calls is yellow. A file that is still being written does not turn the counter red. A quiet gateway does not turn it red while another gateway's file was last or is still in the folder. Green or yellow lasts until the next empty SMG scan, on the same interval as the softswitch scan. The two clocks stay separate. There is no new migration.

## v1.112.0 — Call journals show time since the last file

«Телефонный трафик», «Операторы связи», «География звонков», «Сырые данные», and «Звонки на SMG» show how long it has been since the importer took a file. The counter sits in the title row, to the left of that row's buttons. Under an hour it reads `mm:ss`. From one hour it reads `h:mm:ss`. A file that contains call rows resets it, including a file whose calls were already in the database. A file with no call rows resets it too. A look that finds no new file does not.

On the softswitch pages the digits are green after a file that contained calls, yellow after a file with no calls, and red after a later scan that found neither a ready nor a young file. Green or yellow lasts until that empty scan. The scan runs on the registration interval, 60 seconds by default, and can land immediately after an import. «Звонки на SMG» uses the same counter with no color. The two sides do not share a clock. «Детализация» and «Статистика» do not show it. Hovering names the state and the time of that file. There is no new migration.

## v1.111.0 — One month delete covers CDR and SMG

Settings → «Хранение данных» lists one row per month for softswitch CDR and SMG. The columns are calls, seconds, and minutes for each. Seconds and minutes for SMG come from the integer `duration` field, with the same 3-second grace as CDR. The sizes of the CDR tables and `smg_cdr_records` are shown separately. The free-space warning for «Сжать базу» is still twice the sum of every table that `VACUUM FULL` copies.

One «Удалить» removes that month from both tables, then the jobs and audit rows whose timestamps fall in the same UTC month. Only the oldest month that still has CDR or SMG rows can be deleted, and never the current month. The live banner adds «Звонки SMG» with the same waiting, in-progress, and done states as the other stages.

An SMG file that contains the month being deleted stays in the inbox. Those rows are not inserted until the delete finishes. «Повторить импорт» during the delete does not clear that hold. A restart continues SMG, then jobs and audit, after the CDR rows of that month are already gone. Months whose CDR was deleted by an older release and whose SMG rows remain show up in the table and are deleted with the same button, oldest first. There is no new migration.

## v1.110.0 — SMG import shows files and errors in Jobs and Audit

«Задачи» and «Аудит» for `smg.import` now carry the same kind of detail as a softswitch CDR import. A clean run lists how many calls were inserted, how many files were read, how many lines were bad, and how many calls were already in the database. The expanded row names the file. A file left in the inbox with an error marks the job failed and puts that error in the result, including «Файл пустой» and «Частичная загрузка». The finish audit row stores status, file names, counts, and the error text. A run that only waited for a file still being written stays successful and has no error. There is no new migration.

## v1.109.0 — Softswitch CDR waits until FTP has finished the file

A softswitch dump can be marked «Файл пустой» while `STOR` has only just opened it. `ftp-srv` truncates the file before the bytes arrive, and the import of the previous file could record that zero size. If the clock did not move the modification time, later imports skipped the dump even after it was full. «Скачать» still returned the calls.

Import now ignores a file whose `STOR` is open, and reads it as soon as that `STOR` finishes. A file that shows up without `STOR` waits two seconds so a copy still being written is not deleted. If the file grows during the read, it stays in the inbox. A journal row that says the file is empty does not hold it once the file has bytes, so the next import loads `20261014_035348` without «Повторить импорт». A `STOR` that really closed with no bytes is still an error. SMG import is unchanged. There is no new migration.

## v1.108.0 — SMG calls are one gateway at a time

«Звонки на SMG» shows one gateway. The gateway menu is the «Узел» column (`device_sign`). There is no mixed table. The month menu sits at the right of the filter row, and the gateway menu sits immediately to its left. A gateway label is the node name and that node's call count for the month. The count ignores the phone search and the column filters. The number under the table includes them. Menu order is the database order of `device_sign`.

The first open, a month change, and a poll after an import recount the menu. Search, a column filter, the next page, and a gateway change do not. A month that no longer has the selected node switches to the first node of that month in the same response. Column filters stay when the month changes. Changing the gateway clears them and keeps the phone search. The «Узел» column stays in the table and is not a column filter.

The page query is equality on `device_sign` plus the disconnect-time range, ordered by `disconnect_time` and `id`, both descending. The new index is `(device_sign, disconnect_time DESC, id DESC)`. The index on `device_sign` alone is dropped in the same migration. The index on `disconnect_time, id` stays, so the gateway menu can walk one month. `CREATE INDEX` blocks writes on `smg_cdr_records` until it finishes and does not block reads. Do not deploy while a database compression of that table is running. The app pool waits 5 seconds for a lock. An `smg.import` that hits this build fails, leaves the file in the inbox, and does not mark it as a bad file. The next import inserts the rest of that file. Softswitch CDR writes are not blocked.

Migration: `20261014030000_smg_device_disconnect_idx`.

## v1.107.0 — SMG month list follows disconnect time

«Звонки на SMG» selects a month by the range of «Время разъединения вызова»: from `YYYY-MM-01 00:00:00` inclusive to the first instant of the next month exclusive. December rolls into January. For rows this importer writes, that is the same month as the civil date stored in `disconnect_day`. The list order uses a new index on `disconnect_time` and `id`, both descending. `CREATE INDEX` blocks writes on `smg_cdr_records` until it finishes and does not block reads. Do not deploy while a database compression of that table is running. The month switcher is not recounted while the next page of the table loads.

A CDR row shorter than its header by more than one field is a bad line. The file stays in the error list. One missing trailing field still loads: that is the empty last column collapsed into the terminator. Rows already inserted stay. There is no rewrite of stored calls.

The open page reads the latest finished `smg.import` before it reads the table. A call that lands after that read shows up on the next poll. The first import after an empty history does the same when it inserted rows or recorded bad lines. An empty import still leaves the rows in place.

Migration: `20261014020000_smg_disconnect_time_idx`.

## v1.106.0 — An empty SMG file may repeat its header

Eltex sometimes closes a CDR file that has no calls as a banner, the column header, a blank line, and the same header again. The second header was read as a call, so the file stayed in the error list with «нераспознано время разъединения». A line that matches the file header is now skipped. A real row with a bad disconnect time is still reported. After this image is deployed, use «Повторить импорт» once so the held file is cleared. There is no new migration.

## v1.105.0 — SMG calls refresh after an import that wrote rows

«Звонки на SMG» polls while the tab is visible, on the same 4 second rhythm as the softswitch traffic table. The list reloads when a later `smg.import` inserted rows or recorded bad lines. An empty import, including one started by a softswitch file on the shared FTP, advances the cursor and leaves the table in place. A hidden tab stops polling. A background failure does not clear the rows. There is no new migration.

## v1.104.0 — Passive FTP data ports for the SMG upload

Eltex SMG opens the file channel with `PASV` on the same listener the softswitch uses. Without an advertised address that command is rejected and the file never starts. Settings → FTP now has «Внешний IPv4 для пассивного режима». An empty value stores nothing and passive mode stays rejected, so the softswitch active upload is unchanged. A hostname is rejected. The reply uses that IPv4 and a port from 50100–50109.

Docker publishes `50100-50109:50100-50109`. Those host ports must be free before the stack update, and the host firewall must allow them the same way it allows 2121. Clearing the address turns passive mode off again without rolling back the image. There is no new migration.

## v1.103.0 — SMG CDR uses the softswitch FTP inbox

Eltex SMG-1016M uploads CDR through the same FTP listener as the softswitch, port 2121, with the same login. On the gateway the path is `/smg`. Files land in `cdr-inbox/smg`. The softswitch importer still reads only `YYYYMMDD_HHMMSS` names in the inbox root.

The separate SMG listener, host port 2122, and the Settings block «FTP — звонки SMG» are gone. The `smgFtp*` columns stay in `app_settings` so an image from v1.102.0 can still boot. There is no new migration. The unused volume `reg_smg_cdr_inbox` stays mounted.

## v1.102.0 — Ingest Eltex SMG-1016M CDR

«Звонки на SMG» lists calls from Eltex SMG-1016M. The gateways upload CDR by active FTP into a directory of their own (`reg_smg_cdr_inbox`, host port 2122). Settings has a separate block: enable, login, write-only password, port. The port cannot be the softswitch FTP port. PASV is not published.

Short firmware files have 50 columns. Full firmware files add «Время в очереди» and «Тип переадресации». A missing column is stored empty. The node is «Узел» (`Device Sign`). A clean file, including a header with no calls, is deleted. A bad line keeps the file, inserts the good rows, and shows the file name with «Скачать» and «Повторить импорт». A file that is still being written waits two seconds.

The month selector counts calls by the civil date of «Время разъединения вызова». Database compression includes `smg_cdr_records` after the softswitch CDR tables. Deleting an RTU month does not touch this table.

Migration: `20261013140000_smg_cdr`.

## v1.101.0 — Load a CDR row whose Call-ID contains a raw quote

A softswitch dump quotes every field and joins them with `";"`. A SIP Call-ID can contain a raw `"` that is not doubled. The quote-state split then loses the rest of the line and reports the wrong field count, so the file stays in the inbox.

Rows that already split into 120 fields keep that result. The header and the 10-column enrich parser are unchanged. Only a rejected data line is split again on `";"`. That second result is kept when it has exactly 120 fields. `""` inside a field is still one quote. A short or truncated line still fails. The stored Call-ID keeps the quote.

There is no new migration. Retry import on the held file inserts the rows that this recovers and then deletes the file.

## v1.100.0 — Download a failed CDR dump from raw data

«Сырые данные» lists each file the CDR import held back. Each row has «Скачать». The download is that inbox dump, with its original name and no extension. The route serves it only when the name is a softswitch dump (`YYYYMMDD_HHMMSS`) and that name is in the poison journal, including a file held while a month is deleted. A file still waiting for import is not served. The resolved path must stay inside the inbox, so a symlink that leaves the directory is refused. The bytes are the file on disk now; the journal mtime is not required to match. Database compression does not block this download: the file is not in the CDR tables.

There is no new migration.

## v1.99.0 — Compress the database after a month delete

«Сжать базу» on «Хранение данных» runs `VACUUM FULL` on `cdr_voipmonitor_links`, then `cdr_records`. It copies live rows and swaps each file at the end of that command. It does not delete rows. It does not rewrite `job_runs` or `audit_logs`. A month delete still removes that month's calls, job runs, and audit rows; this button only returns the disk those calls occupied.

The operator types `СЖАТЬ`. The job starts only when CDR import, month purge, VoIPmonitor match, side refresh, tariff rating, and month export are idle. While it runs, those jobs stay queued out, and traffic, stats, detail, and the jobs-list CDR probes answer immediately instead of waiting on the lock. The app pool uses a 5 second `lock_timeout` so a missed reader releases its connection. The vacuum session uses its own connection, with `statement_timeout` off and `lock_timeout` of 60 seconds. If that lock is not available, the job fails and the current table is unchanged.

The storage page lists the two tables. The active line shows the Postgres phase from `pg_stat_progress_cluster` when that view has a row. A failure, including `interrupted: process restarted`, stays on the page until the next start. A restart does not resume the rewrite. Inbox files are imported after the in-process flag drops, and again on process start. Free space on the Postgres volume must be at least twice the size of the two relations. The app cannot see that free space. One app replica remains required.

There is no new migration.

## v1.98.0 — Interrupted month purge finishes jobs and audit

A purge that was interrupted after its calls were already deleted resumes on the next process start. Startup reclaims the running row (`interrupted: process restarted`) and keeps its month and call count. If that month has no CDR rows left and still has job runs or audit rows in its UTC window, the app enqueues one history-only `cdr.purge.month`. It does not delete calls. It does not touch a month that has no interrupted purge of its own. A purge interrupted while calls remain stays on the storage table; the operator starts it again.

The resumed job writes the previous call count before the first history delete, so a second restart still finds the month. It checks that every foreign-key index from `20261010200000_purge_fk_indexes` exists and fails immediately when one is missing. The interrupted row stays eligible, so the next start tries again. The banner shows calls as already done, then moves through jobs and audit. Resume is armed after purge holds are cleared and before the CDR import drain, and the month is held so import cannot write those calls back while history is deleting. One app replica remains required.

There is no new migration. `CREATE INDEX` from v1.97.0 still has to finish before the app starts. Redeploying an older image over this purge drops the banner and leaves that month's jobs and audit in place.

## v1.97.0 — Month purge shows its stages

The storage banner lists the purge in order: calls, then job runs for that UTC month, then audit rows. The active stage shows done / total. A finished stage shows its result. A later stage shows that it is waiting and its total. A stage whose total is 0 is already done. The banner disappears when the job leaves the in-process queue. There is no «done» panel on the storage page.

Counts are taken once, before the first delete, with the same bounds the deletes use. The loop still stops when a batch returns 0. A mismatch between the count and the deletes is shown and does not fail the job. An older running row without `stages` still shows the single calls line.

A restart still drops the job (`interrupted: process restarted`). On v1.97.0 the next purge deletes the oldest month that still has calls and does not finish jobs and audit for a month whose calls are already gone. v1.98.0 resumes that history on the next start.

The migration only adds indexes: `job_runs.startedAt`, `cdr_records.lastJobRunId`, `reg_change_events.jobRunId`, and the smaller foreign keys that point at `job_runs`. It does not rewrite stored CDR rows. `CREATE INDEX` blocks writes on each table until it finishes. On `cdr_records` that lock is the long one. Deploy when CDR import can wait. Do not deploy while a purge is still running if that purge should finish its own job and audit stages: the process restart aborts it.

Autovacuum is still not part of the purge. Ordinary autovacuum marks freed pages for reuse. It does not shrink the file.

## v1.96.0 — Terminator capacity is «Канальность»

`Class4, 5 - Terminator Capacity Exceeded` is category «Ошибка» and type «Канальность». The check sits immediately after `Class4, 4 - Originator Capacity Exceeded` and beats redirect, check, phantom, outgoing, and incoming. Status is unchanged. The row uses the same red fill as every other «Ошибка».

«Детализация» adds «Канальность» before «МГ/МН». The cell is the month's count of those calls. Originator capacity counts for the client of the A-number. Terminator capacity counts for the client of the B-number. Zero is a dash. The total is the sum of the cells and is not yellow. A client with only these calls still appears. The other columns keep the call. The per-call XLSX sheet does not add this column. Its category and type are recomputed from the same rules.

A historical terminator-capacity call that was rated outgoing loses direction, price, and charge, so «МГ/МН» drops for the A-number client. Originator-capacity rows already store an empty tariff. The tariff backfill rewrites category, type, and those cells before the app starts. The v1.94.0 functions stay as shipped. `npx prisma migrate deploy` alone leaves stored rows unchanged.

## v1.95.0 — Канальность reads terminating capacity

«Канальность» on «Регистрации» copies `phone_endpoints.data["ТЕРМ. емкость"]` (the letter е), the same cell as «Телефонные номера». «ИНИЦ. емкость» is not a fallback. The RTU CSV header «ТЕРМ. Ёмкость» is not read. Empty, whitespace-only, and a missing catalog row stay empty («—», empty facet / XLSX cell). `"0"` stays `"0"`. Match by SIP number and first-row-by-name are unchanged. No migration. CDR type «Канальность» is unchanged.

## v1.94.0 — Outgoing direction on every status

«Исходящие» is «Исходящий». «Ошибки» is «Ошибка». The checkbox «Ошибки звонков», the type «Ошибка маршрута», and the group «Исходящий трафик» keep their names.

Every «Исходящий» call stores the catalog direction when the B-number is 11 digits starting with 7 and an ABC row matches. That includes «Местный», «Мобильный», «Междугородный», «Международный», and «Редирект», and it includes status «Неуспешный». A number outside that shape, or with no ABC row, still stores an empty direction. «Входящий», «Фантомный», «Проверка», and «Ошибка» stay unrated.

Price and charge are unchanged: only «Исходящий» with status «Успешный» or «Паркинг». «Местный» stores direction and leaves price and charge empty. «Междугородный», «Международный», «Мобильный», and «Редирект» store direction, price, and charge, including the three-second grace. A failed outgoing call stores direction and leaves price and charge empty, not `0.00`. «МГ/МН» does not change.

The category backfill no longer selects stored «Ошибка». That word is the live error category, and the old still-check would stop the migrator on the next restart. The tariff backfill rewrites the two labels and fills direction on failed outgoing rows. The v1.93.0 functions stay as shipped. `npx prisma migrate deploy` alone leaves stored rows unchanged.

## v1.93.0 — Mobile type and one «Ошибки» category

«Мобильный» is a call type. An 11-digit number starting with 79 is mobile, and 79 is no longer intercity. Outgoing and redirect look at the B-number. Incoming and phantom look at the A-number. The check sits after a local pair and before international, so a 79 number is not international.

Outgoing mobile is rated from the tariff catalog: the longest ABC on the B-number, that row's direction and price. Incoming and phantom mobile stay unrated. «Мобильный» is included in the «Успешные» checkbox. The three-second grace is unchanged: 0–3 ceiled seconds are 0 minutes and store `0.00` with direction and price.

«Ошибка маршрута», «Нет регистрации», and «Проверить» are one category, «Ошибки». Those first two phrases, plus the new type «Канальность», are types. Type «Ошибка» is gone. «Канальность» is the exact disconnect code `Class4, 4 - Originator Capacity Exceeded`. The three codes are checked first and beat redirect, check, phantom, outgoing, and incoming. «Проверить» is the leftover type and is checked last. Its category is still «Ошибки».

An outgoing call with a known side A is «Ошибки» / «Проверить» before geography when the B-number starts with 7 and is not exactly 11 digits, is all digits and shorter than 10 (including empty), or is all digits and longer than 15. Exactly 11 digits starting with 7 stay local, mobile, intercity, or international. 10–15 digits that do not start with 7 stay international. Incoming looks at A and is not affected. Redirect and check without an error code stay themselves even when B is short.

An empty duration is «Неуспешный», including on exact `Service_Parking`. «0» is non-empty. Every other call on exact `Service_Parking` is «Паркинг». `Service_Parking_1` and a name with a space are not parking.

«Ошибки» use the existing light-red fill and outrank parking blue and failed gray. Phantom stays green. There is no purple fill. The checkbox «Ошибки звонков» matches category «Ошибки». The parking checkbox is status «Паркинг», including phantom and errors on that device.

Rated redirects that carried an error code, and outgoing calls with the capacity code, lose direction, price, and charge because they become «Ошибки». «МГ/МН» is the sum of stored charges, so that sum drops for those rows. Mobile charges stay.

The new migration replaces geography, category, type, status, and the rater. The v1.91.0 and v1.92.0 migrations stay as shipped. The tariff backfill rewrites category, type, status, and charge before the app starts. `npx prisma migrate deploy` alone leaves stored rows unchanged.

## v1.92.0 — Three-second grace before a billed minute

Minutes stay derived from ceiled seconds and are still not stored. A call of 0, 1, 2, or 3 seconds is 0 minutes. From 4 seconds, minutes are still `CEIL(seconds / 60)`. 3000 ms is 3 seconds and 0 minutes. 3001 ms is 4 seconds and 1 minute. 61 seconds is still 2 minutes. A blank duration stays blank.

«Стоимость» of a rated call is those minutes times the per-minute price, ceiled to a kopeck. Zero minutes store `0.00` and keep direction and price. Who is rated does not change.

Every «Минуты» surface uses the grace: phone traffic, statistics, detail, the month table on settings, and both XLSX sheets. Call counts stay. Historical minute totals drop for calls of 1–3 seconds. Stored charges for rated calls of 1–3 seconds change from one minute to `0.00`, so «МГ/МН» drops for past months. Already downloaded workbooks stay as they were.

The new migration replaces `cdr_rate_call` only. The v1.91.0 migration stays as shipped. The tariff backfill rewrites changed charge cells before the app starts. `npx prisma migrate deploy` alone leaves stored charges unchanged. The tariff-rate job does not redo this pass while the tariff generation is already current.

## v1.91.0 — Call type column

«Местный», «Междугородный», «Международный», and «Редирект» are one category, «Исходящие». The new stored column «Тип» sits between «Категория» and «Статус» on raw data, phone traffic, geography, operators, and both XLSX sheets. It is filterable. There is no new index.

Type is «Местный», «Междугородный», or «Международный» from the same geography rules. Outgoing and redirect use the B-number. Incoming and phantom use the A-number. «Редирект» is a type of «Исходящие», including when side A is unknown. «Проверка» has type «Проверка». «Нет регистрации» and «Ошибка маршрута» have type «Ошибка» and stay separate categories. «Проверить» has type «Проверить». Phantom keeps category «Фантомный»; its type is the geography, not the word «Фантомный».

An empty duration stores «Неуспешный». «0» is still success. Exact `Service_Parking` with a non-empty duration is «Паркинг», including redirect and check even when a winning disconnect code is present. Phantom on that device is «Успешный» or «Неуспешный».

Only «Исходящие» with type «Междугородный», «Международный», or «Редирект» and status «Успешный» or «Паркинг» get a price and charge. «Исходящие» / «Местный» stores the catalog direction from the B-number and leaves price and charge empty. A failed local call stores no direction. Every other category stores no direction, price, or charge. The МГ/МН total is still the sum of stored charges. Statistics and device slices are unchanged.

The checkbox «Успешные» is status «Успешный» and either «Входящий» or «Исходящие» with type «Местный», «Междугородный», or «Международный». Redirect is excluded. Row colors still follow category and status. A successful redirect stays unfilled. Parking stays blue.

The new migration adds `call_type` and replaces the functions. The v1.90.0 migration stays as shipped. The category backfill rewrites the four old geography labels, fills empty types, and renames stored «Неуспешные». The app does not start until that script exits. `npx prisma migrate deploy` alone leaves the old labels in place.

## v1.90.0 — Parking is a status

Successful calls on exact `Service_Parking` keep their ordinary category and store status «Паркинг». «Местный (П)», «Междугородный (П)», «Международный (П)», and category «Паркинг» are gone. A known side A is «Местный», «Междугородный», or «Международный». An unknown side A with a known side B is «Входящий». «Редирект» and «Проверка» on that device are «Паркинг» too, even when a disconnect code is present. An empty duration stays «Неуспешные» and loses the parking mark. «0» is still success. Phantom stays «Фантомный» with «Успешный» or «Неуспешные». «Нет регистрации» and «Ошибка маршрута» stay their own categories and do not become «Паркинг».

«Паркинг» is blue on «Местный», «Междугородный», «Международный», «Входящий», «Редирект», and «Проверка». The parking checkbox matches that status. Successful non-parking «Проверка» stays yellow. A failed «Проверка» is gray. A call that matches no category rule is «Проверить» and purple, including when it is failed. It is not part of «Ошибки звонков». There is no new checkbox.

«Местный» still stores direction «Местный звонок» with no price or charge. Successful «Междугородный», «Международный», and «Редирект» with status «Паркинг» rate the same way as «Успешный». «Входящий» and «Проверка» stay unrated. Statistics and the detail group «Входящий паркинг» still count the device, not the category text.

The new migration replaces the status function and the rating function. The v1.89.0 migration stays as shipped. The category backfill rewrites the four removed labels and stored «Ошибка», then marks successful redirect and check rows on `Service_Parking`. The app does not start until that script exits. `npx prisma migrate deploy` alone leaves the old labels in place.

## v1.89.0 — Short call category labels

The eight geography labels are shorter. Rules are unchanged. «Исходящий местный» is «Местный», «Исходящий междугородный» is «Междугородный», «Исходящий международный» is «Международный». Parking with a known side A is «Местный (П)», «Междугородный (П)», or «Международный (П)». «Входящий паркинг» is «Паркинг». «Фантомный трафик» is «Фантомный». The traffic filter uses the same phantom label.

«Местный» and «Местный (П)» still store direction «Местный звонок» and leave price and charge blank. The month sheet and the enrich workbook recompute the category, so both sheets use the short names.

«Детализация» groups «МГ/МН» the same way as the other counts, with a narrow no-break space. Zero stays a dash. The «Минуты» cell under «Межгород» keeps its right border.

Stored rows are rewritten by the category backfill after migrate. The v1.88.0 migration stays as shipped. Statistics headers and the detail group «Входящий паркинг» are slice names, not call categories.

## v1.88.0 — Local, intercity, and international call categories

«Исходящий звонок», «Внутренний звонок», and «Исходящий паркинг» are gone. A known side A is «Исходящий местный», «Исходящий междугородный», or «Исходящий международный». The same split on `Service_Parking` is «Паркинг местный», «Паркинг междугородный», or «Паркинг международный». «Входящий звонок» is now «Входящий». An unknown side A stays incoming, incoming parking, phantom, or error.

A local call needs both numbers to be 11 digits starting with 73, 74, or 78, and the longest tariff ABC of each number must share one direction that starts with «г. ». Anything else with a national B-number (73, 74, 78, or 79) is intercity. A B-number outside that shape is international. The month sheet and the enrich workbook recompute the category from the same rule, using the loaded tariff snapshot.

«Исходящий местный» and «Паркинг местный» store direction «Местный звонок» and leave price and charge blank, including failed calls. Successful intercity, international, redirect, and the matching parking categories still take the longest ABC when the B-number is 11 digits starting with 7.

«Детализация» adds «МГ/МН» after «Межгород». The cell is the sum of stored charges for the month's calls whose A-number belongs to that client. Zero is a dash. The yellow total is the sum of those cells.

Stored rows are rewritten by the category and tariff backfills after migrate. The v1.79.0 through v1.87.0 migrations stay as shipped.

## v1.87.0 — Tariff columns on traffic; billing screen and /storage redirect removed

«Телефонный трафик» shows «Направление» after «Переадресация», then «Секунды», «Минуты», and «Стоимость». «Стоимость» stays bold, together with the phone-number columns. «Минуты» are still `CEIL(ceiled seconds / 60)` per call, not stored, and not filterable. A blank duration stays blank. «Цена» is not a column on this screen. Calltrace stays at the end.

«Биллинг звонков» (`/billing`) and its nav item are gone. There is no redirect. The rating function, stored direction, price, and charge, the raw table, and the month and enrich sheets are unchanged.

The old `/storage` page redirect is gone, including the `#cdr-storage` anchor. The month table stays at the bottom of «Настройки» and still loads through `GET /api/storage` and `POST /api/storage/purge`.

## v1.86.1 — Money formatter typechecks on the image build

The two-decimal formatter no longer uses BigInt literals. The image build targets ES2017, and those literals failed `next build` for v1.86.0. Display is unchanged.

## v1.86.0 — Two decimal places for price and charge

«Тарификация» shows «Цена» with two decimal places. «Сырые данные» and «Биллинг звонков» show «Стоимость» the same way. A blank cell stays blank. The stored catalog price still keeps up to six fractional digits; only the table text is rounded to a kopeck.

The month sheet and the enrich traffic sheet write «Цена» and «Стоимость» as numbers with format `#,##0.00`: a thousands separator and two decimal places. An unrated call still leaves those cells blank.

## v1.85.0 — Drop cost and profit

«Себестоимость» is gone from «Тарификация», the tariff snapshot, and the XLSX upload. The file headers are «Направления», «ABC», and «Цена». A file that still has «Себестоимость» does not replace the snapshot. The snapshot already in the database keeps its directions and prices.

«Сырые данные», «Биллинг звонков», the month sheet, and the enrich traffic sheet no longer show «Себестоимость» or «Прибыль». «Направление», «Цена», and «Стоимость» stay. «Стоимость» is still CEIL(seconds/60) × price per minute, ceiled to a kopeck. Successful outgoing, internal, redirect, and parking calls with an 11-digit B-number starting with 7 still rate. A failed call stays blank. «Детализация» never had those columns.

Stored `tariff_cost`, `tariff_profit`, and `tariff_rates.cost` are dropped. The rating function is replaced in a new migration; the v1.79.0 through v1.82.0 migrations stay as shipped. Existing direction, price, and charge cells are not rewritten. API keys still cannot open tariffs.

## v1.84.0 — Seconds label and per-call minutes on billing

CDR screens and the jobs table say «Секунды» where they said «Длительность». The stored field stays `elapsed_time`, and the cell is still `CEIL(ms/1000)`.

«Биллинг звонков» shows «Минуты» after «Секунды». Minutes are `CEIL(ceiled seconds / 60)` per call, the same rule as the month sheet. A blank duration stays blank in both cells. Zero milliseconds stays 0 and 0. The column is not stored and has no filter.

The month sheet writes «Цена» as a number with format `0.00`, the same as «Стоимость», «Себестоимость», and «Прибыль». A blank price stays blank.

## v1.83.0 — Month purge holds the file and clears that month's jobs and audit

Import skips a month for the whole file once that month is the purge target, even if the target clears before the file ends. The file stays on disk without a purge-hold mark when the delete has already finished, so the drain can load it. A restart drops leftover purge-hold marks. Retry keeps the hold only while that month is still being deleted.

After the CDR rows of a month are gone, jobs and audit whose timestamps fall in that UTC month are deleted in batches. The purge job itself stays. Registrations and the phone catalog stay; their link to an old job is cleared by the existing foreign key. «Хранение данных» says so before the operator confirms.

A month sheet writes tariff cells from the database update only when a blank side is filled. Other rows keep the tariff read with the row.

## v1.82.0 — Internal calls have zero cost

A successful «Внутренний звонок» still takes the tariff charge and writes «Себестоимость» `0.00`. «Прибыль» is that charge. This is the same money rule as «Исходящий паркинг». A failed internal call stays blank. The rating function is replaced in a new migration; the v1.79.0 and v1.80.0 migrations stay as shipped. The migrator backfill rewrites stored internal rows on the next deploy.

## v1.81.0 — Remove unused month window and legacy Calltrace rewrite

Month filters, purge, statistics, detail, and the month sheet still use the UTC `cdr_date` prefix. Calltrace links are still official `fcallid` URLs after a confirmed match. The old timezone month window (v1.14 export buttons) and the unused `fId` card rewriter are gone. Screens, filters, and stored links are unchanged.

## v1.80.0 — Call billing

«Биллинг звонков» (`/billing`, `phones:read`) sits in the CDR nav between «Телефонный трафик» and «Операторы связи». The table is the traffic summary without Calltrace. «Направление» follows «Переадресация». «Стоимость», «Себестоимость», and «Прибыль» follow «Секунды». «Стоимость» values are bold on this screen only. «Цена» is not a column here.

The month sheet and the enrich traffic sheet replace «Тариф» with «Цена» from the tariff snapshot (`tariff_price`, the same text as «Тарификация»). «Направление» follows «Сторона В». «Себестоимость» and «Прибыль» follow «Стоимость». «Цена» is text. The three sums are numbers with format `0.00`. An unrated call leaves those cells blank. «Стоимость» values and both phone-number columns are bold on the traffic sheet and on «Детализация» (numbers only; that sheet's columns are unchanged). API keys still cannot download the file. The price column is a new migration; the v1.79.0 rating migration is unchanged. The migrator backfill writes the price on the next deploy.

## v1.79.0 — CDR tariff columns

«Сырые данные» shows Направление, Стоимость, Себестоимость, and Прибыль after Статус. A successful «Исходящий звонок», «Внутренний звонок», or «Редирект» whose B-number is 11 digits starting with 7 takes the longest matching ABC from the tariff snapshot. Equal ABC length keeps the earlier file row. Стоимость is CEIL(seconds/60) × price per minute. Себестоимость is ceiled seconds × cost per minute / 60. «Исходящий паркинг» uses the same charge and writes cost `0.00`. Прибыль is charge minus cost. Money is ceiled to a kopeck toward +infinity and stored with two decimal places. Other category and status combinations stay blank.

The same function fills existing rows at migrate time and again after every successful tariff upload. A bad tariff file does not replace the snapshot and does not start a recompute. New imports and side refreshes that change category, status, B-number, or duration recompute that row. API keys do not receive Себестоимость or Прибыль and cannot filter by them.

## v1.78.0 — Tariff catalog

«Тарификация» sits in the admin nav between «Настройки» and «Задачи». Admin and operator (`phones:read`) can open it. API keys cannot. The table lists Направления, ABC, Цена, and Себестоимость. «Загрузить данные» replaces the whole snapshot from an XLSX with those four headers. A file that fails validation leaves the previous snapshot in place. ABC is a digit fragment of a phone number (leading zeros kept when the cell is text). Price and cost are decimals with up to 6 fractional digits.

## v1.77.0 — Call and minute columns are 80px

«Звонки» and «Минуты» on Детализация and Статистика are 80px wide. Headers stay centered, and numbers in the cells and the totals row stay right-aligned. The Детализация client column still grows from 250px to the longest name. The Статистика name column stays 210px.

## v1.76.0 — Call and minute columns are 70px

«Звонки» and «Минуты» on Детализация and Статистика are 70px wide, and those headers are centered. Numbers in the cells and the totals row stay right-aligned. The Детализация client column still grows from 250px to the longest name. The Статистика name column stays 210px.

## v1.75.0 — Plain «Успешные» checkbox label

The CDR toolbar checkbox «Успешные» is plain 12px text. The transparent badge is gone, so the label no longer takes the colored-mark padding. It stays vertically centered with the checkbox and the neighboring marks. The other row-color checkboxes keep their fills. The success filter is unchanged.

## v1.74.0 — Main column left inset is 16px

The admin main column left padding is 16px, the same as the top inset. The right side stays 24px and the bottom stays 12px.

## v1.73.0 — Section title caps line up with the toolbar buttons

Section titles trim the empty space above the capitals, so the top of the letters meets the top edge of the buttons on the right. Font size stays 20px. The gap between the title and its subtitle stays; that pair’s bottom edge moves up by the trimmed amount. Pages without toolbar buttons use the same trim, so the letters sit on the 16px line.

## v1.72.0 — Main column top inset matches the nav

The admin main column top padding is 16px, the same as the left nav. Side padding stays 24px and the bottom stays 12px. Section title line-height is unchanged, so the letters still sit inside that 16px line.

## v1.71.0 — Section titles are 20px

Page section titles (`h1`) are 20px (`text-xl`, line-height 28px). The muted line under each title stays 14px. Nested `h2` headings stay 16px. Login card title, navigation, and table text are unchanged.

## v1.70.0 — Count line sits 12px above the screen edge

The gap under «Показано … из …» matches the 12px gap above that text. Admin pages use 12px bottom padding; top and side padding stay 24px. Groups, statistics, settings, and enrich share that bottom inset.

## v1.69.0 — 12px table count line

The «Показано … из …» line under tables, including «0 результатов», uses the same 12px as table cells. Top padding and the border stay. The in-scroll «Загрузка…» line stays 14px.

## v1.68.0 — Search field and month menu fit their labels

The «Телефонный номер» field on Registrations, Phones, and CDR toolbars is as wide as that placeholder, with the same gap on the left and the right. Month menus and the Phones section menu are as wide as the widest option plus the arrow slot. The left-nav database size is saturated green.

## v1.67.0 — CDR «Успешные» and plural failed status

CDR toolbars (traffic / geography / operators / raw) put «Проверка» after «Паркинг» and before «Неуспешные», then «Успешные». «Успешные» keeps «Входящий звонок», «Исходящий звонок», and «Внутренний звонок» only when status is «Успешный». The other checkboxes still combine with OR. Stored status «Неуспешный» is now «Неуспешные» in the column, the gray fill, and new month/enrich XLSX. The checkbox row does not filter those exports.

The migrator replaces `cdr_call_status` in place (the trigger still calls it) and rewrites stored «Неуспешный» in primary-key batches of 5000, status only. The app does not start until that script exits. `npx prisma migrate deploy` alone leaves the old status text in place.

## v1.66.0 — 12px search toolbar text

Registrations, Phones, and Traffic search rows use 12px for the phone field, checkbox labels, the reset button, and the section or month select (including the invisible width span). The phone field stays 12px below and above the `md` breakpoint. Checkbox chips keep `leading-none` and medium weight. Control heights are unchanged.

## v1.65.0 — 13px search toolbar text

Registrations, Phones, and Traffic search rows use 13px for the phone field, checkbox labels, the reset button, and the section or month select (including the invisible width span). The phone field stays 13px below and above the `md` breakpoint. Checkbox chips keep `leading-none` and medium weight. Control heights are unchanged.

## v1.64.0 — «Проверка» from the dial object and test sides

«Проверка» is exact `dp_name = Service_Check`, or `side_a` / `side_b` starting with `Тест ` (the space is part of the prefix; `Тест` and `Тест_1` do not match). Terminating `dst_name = Service_Check` is no longer «Проверка». «Редирект» still wins. The checkbox, row fill, and month/enrich XLSX follow the stored category and the same TypeScript rule.

The migrator replaces `cdr_call_category` with a six-argument function (`dp_name` last), points the existing trigger at it, then drops the five-argument function. It rewrites old `dst_name = Service_Check` rows through the indexed pass, then walks the primary key once for `dp_name = Service_Check` and sides `Тест …`. The app does not start until that script exits. `npx prisma migrate deploy` alone leaves old rows unchanged.

## v1.63.0 — No «Редирект» checkbox

The CDR toolbar checkbox «Редирект» and its list filter are gone. Category «Редирект» is still stored and shown. A successful redirect row has no fill; a failed one stays gray. The other five checkboxes, row colors, and the label backfill are unchanged.

## v1.62.0 — CDR toolbar filters follow category and status

«Фантомный звонок» is stored as «Фантомный трафик». Status «Удачный» is «Успешный»; «Неудачный» is «Неуспешный». Classification rules are unchanged: empty `elapsed_time` is failed, `0` is success.

CDR toolbars (traffic / geography / operators / raw) drop «Недозвон». Six checkboxes match stored columns and combine with OR: «Фантомный трафик», «Ошибки звонков» («Ошибка маршрута» and «Нет регистрации» only), «Паркинг» (incoming and outgoing parking on `dst_name`), «Редирект» (no fill), «Неуспешный», «Проверка». Table rows and month/enrich XLSX use the same fills. Gray is only «Неуспешный» when the category has no color of its own. A missing enrich `elapsedTime` stays «Успешный».

The migrator rewrites old labels in primary-key order, 5000 rows at a time, then `ANALYZE` if it changed anything. The new app does not start until that script exits. `npx prisma migrate deploy` alone leaves the old labels in place.

## v1.61.0 — Extra call categories, billing hyphen, database size

Four categories are checked before parking and direction: «Редирект» (`src_name` starts with `Redirect_`), «Проверка» (exact `dst_name = Service_Check`), «Нет регистрации» (`Class4, 1 - Unregistered IP Address`), «Ошибка маршрута» (`Class4, 40 - Gateway Is Invalid`). The migrator rewrites every stored «Нет в биллинге» side to `-` and recomputes categories. `-` is an unknown side, same as `""`. Blue miss text stays on side A/B only. Month and enrich XLSX use the same labels and write the hyphen as text.

The left-nav clock block adds «БД» with the whole project database size (`pg_database_size`), always in gigabytes with one decimal. It refreshes once a minute while the tab is visible.

## v1.60.0 — CDR category and status

Each CDR row stores «Категория» and «Статус». A side counts as filled only when it is a billing description (`""` and «-» are undefined). Parking is exact `dst_name = Service_Parking`. Both sides filled on parking is «Исходящий паркинг». Empty `elapsed_time` is «Неудачный»; `0` is «Удачный».

A `BEFORE INSERT OR UPDATE` trigger writes the columns, including when sides are refreshed. The migration adds the columns and functions only. The migrator then fills existing rows in batches of 5000 and drops the temporary partial index. `npx prisma migrate deploy` alone leaves old rows blank.

Traffic, Geography, and Operators show the columns after «Время». Raw data shows them first. Month export and enrich XLSX write them after «Время» on both sheets. Row colors and the phantom / error / parking / no-answer filters are unchanged.

## v1.59.0 — 12px table text

All data tables use 12px (`text-xs`) for cells and headers. Local `text-sm` overrides are gone so Registrations, Phones, Traffic, Audit, Jobs, and API keys match the shared Table primitive. Header row is `h-7`, body cells `py-0.5`; Stats/Detail sticky second headers use `top-7`. Column-filter header labels are 12px. Settings «API-ключи» heading matches other in-page `h2` (`text-base font-semibold`). Buttons inside cells stay `size="sm"`.

## v1.58.0 — Number and description in the registration detail sheet

The right-hand registration card summary shows «Номер» above «Канальность» and «Описание» after it. Values come from the existing detail payload (`current.phone`, `current.description`); empty description is «—». Table columns, filters, and XLSX are unchanged.

## v1.57.0 — Four display timezones, sidebar back to 141.25px

Settings «Часовой пояс дат» keeps UTC, Калининград (UTC+2), Москва (UTC+3), and Новосибирск (UTC+7). Stored `Asia/Krasnoyarsk` still resolves to Novosibirsk; other removed zones fall back to Moscow. Left-nav sidebar content width returns to 141.25px (`Телефонные номера`). Live UTC date, sister-product links, and civil-clock CDR cells / XLSX are unchanged.

## v1.56.0 — UTC date and sister-product links in the left nav

Left-nav clocks add a live UTC calendar day (`17 сентября`) above `UTC` / `UTC+N`. The date comes from UTC getters, not the Settings display timezone. Right-hand values stay bold. Sidebar content width is 150px so `UTC+12` + `31 сентября` is not clipped.

Between «Статистика» and «Настройки»: «Свободные номера» (`https://did.finenumbers.com/`) and «Ресурс нумерации» (`https://pstn.finenumbers.com/`), each in a new tab. Operator still sees the pair before «Задачи». Tick and civil-clock CDR cells / XLSX are unchanged.

## v1.55.0 — Tighter left-nav vertical spacing

Left-nav items use `py-1` and `gap-0.5` instead of `py-1.5` / `gap-1`. Group separators are `my-1.5`; the separator under the logo is `mb-2`. Font, item size (`text-sm` / 14px), sidebar width, logo padding, and the clocks / «Выйти» footer are unchanged.

## v1.54.0 — Unregistered count on the checkbox

«Без регистрации (N)» on «Регистрации» and «Телефонные номера» → «Транки с регистрацией» shows live Unregistered rows from `reg_current`. N comes from the Registrations snapshot (`GET /api/regs/status`); manual «Загрузить данные» writes it from status before the wait snapshot and again after a successful list reload. Successful scheduled polls refresh the badge; the list reloads only when `lastSuccessAt` changes. Filters, row paint, and the phones catalog «без рег.» subtitle are unchanged.

## v1.53.0 — Детализация and Статистика between CDR and Settings

Left nav puts «Детализация» and «Статистика» in their own group after the CDR block (traffic / operators / geography / raw), with a separator above and another before «Настройки». Admin after that is Настройки / Задачи / Аудит. Operator still sees Задачи after the second separator (Настройки / Аудит stay hidden). Permissions and routes are unchanged.

## v1.52.0 — Release tag on the logout button

The standalone `v{package.json}` line under the left-nav clocks is gone. The outline «Выйти» button reads «Выйти - v1.52.0»: button type for the action, the previous `text-xs font-normal text-muted-foreground` for the tag. `aria-label` stays «Выйти». Clocks and logout are unchanged.

## v1.51.0 — Sidebar clocks labeled UTC / UTC+N

Left-nav clocks are two `text-sm` rows: `UTC: HH:mm:ss` and `UTC+N: HH:mm:ss`. N is the fixed Settings display-timezone offset (`UTC` when that zone is selected). The «Время UTC» / «Местное время» stacks are gone. Tick, civil-clock CDR cells / XLSX are unchanged.

## v1.50.0 — CDR month storage lives on Settings

«Хранение данных» is a section at the bottom of `/settings` (after API keys): month table, totals, oldest-complete-month delete. The admin nav item and `/storage` page are gone; `/storage` still requires `settings:write` and redirects to `/settings#cdr-storage`. The snapshot loads on the client (`GET /api/storage`) so Settings SSH/keys do not wait on the full-table month `GROUP BY`. `POST /api/storage/purge`, `cdr.purge.month`, and civil-clock CDR cells / XLSX are unchanged.

## v1.49.0 — Live clocks in the left nav footer

UTC and local time sit in the left navigation footer (above the version and «Выйти») on every admin page, as two `text-sm` stacks: «Время UTC» / «Местное время». They are gone from CDR table headers. Local time still follows the Settings display timezone. Civil-clock CDR cells / XLSX are unchanged.

## v1.48.1 — CDR header clocks on one 14px line

CDR tables (traffic / operators / geography / raw) show UTC and local time as one `text-sm` line next to the title: «Время UTC: HH:mm:ss Местное время: HH:mm:ss». The two-line 12px stack and header `pt-1.5` are gone. Tick, Settings timezone, and civil-clock CDR cells / XLSX are unchanged.

## v1.48.0 — Live UTC and local clocks on CDR table headers

CDR tables (traffic / operators / geography / raw) show two live `HH:mm:ss` lines next to the title: «Время UTC» and «Местное время». Local time uses the Settings display timezone; both lines share one workstation `Date.now()` snapshot. Detail, table cells, and XLSX stay civil-clock from the CDR file.

## v1.47.3 — Badge chrome on row-color checkboxes

Toolbar labels «Фантомный трафик», «Ошибки звонков», «Паркинг», and «Недозвон» on CDR tables (traffic / geography / operators / raw) use the same pill chrome as the Registrations «Статус» badge (`h-5`, `rounded-4xl`, `px-2`), with 14px text. «Без регистрации» on «Регистрации» and «Телефонные номера» → «Транки с регистрацией» matches. Row fills stay the same pastel tones. Filters, row paint, and XLSX are unchanged.

## v1.47.2 — Traffic status uses the month-count cache

`GET /api/traffic/status` still returns `recordCount`. The extra full-table `COUNT(*)` on every 4s poll is gone; the number is the sum of the existing 60s month-count cache (`cdr_day`). Import and purge already invalidate that cache. Filters, row paint, and XLSX are unchanged.

## v1.47.1 — Color plates on row-color checkboxes

Toolbar labels «Фантомный трафик», «Ошибки звонков», «Паркинг», and «Недозвон» on CDR tables (traffic / geography / operators / raw) use a solid `rounded-sm` plate in the same base fill as the matching row. «Без регистрации» on «Регистрации» and «Телефонные номера» → «Транки с регистрацией» uses the unregistered row tint. The v1.47.0 highlighter stroke is gone. Filters, row paint, and XLSX are unchanged.

## v1.47.0 — Marker legend on row-color checkboxes

Toolbar labels «Фантомный трафик», «Ошибки звонков», «Паркинг», and «Недозвон» on CDR tables (traffic / geography / operators / raw) get a highlighter stroke in the same base fill as the matching row. «Без регистрации» on «Регистрации» and «Телефонные номера» → «Транки с регистрацией» uses the unregistered row tint. Filters, row paint, and XLSX are unchanged.

## v1.46.1 — Канальность is the raw catalog capacity

«Канальность» copies `phone_endpoints.data["ИНИЦ. емкость"]` as stored in «Телефонные номера». An empty / whitespace-only field and a registration with no catalog row are both empty («—», empty facet / XLSX cell). The synthetic fallback is gone.

## v1.46.0 — Канальность on Registrations

«Регистрации» adds «Канальность» between «Телефон» and «Описание». Values come from `phone_endpoints.data["ИНИЦ. емкость"]` when the SIP number matches. Column filters, mutual facets, detail sheet, and the full-table XLSX export include the column. Toolbar phone search is unchanged.

## v1.45.0 — Gray «Недозвон» rows and checkbox

CDR tables (traffic / geography / operators / raw) paint a row gray when side A or B is a known catalog description, «Секунды» is empty (`elapsed_time === ""`), and the row is not phantom / parking / call-error. Toolbar checkbox «Недозвон» keeps that class (OR with the other three). Month XLSX uses the same fill (`#E5E7EB`); `seconds === 0` alone is not empty. The hint under traffic export buttons is gone.

## v1.44.0 — Month XLSX fill note and OOXML regression

«Сохранить данные» still writes the whole selected month. Row fills stay the three table classes (phantom / parking / call-error); blue «-» text is independent. A short hint under the traffic export buttons states that. Tests now assert solid `applyFill` xfs in `styles.xml`, not only the ExcelJS cell getter. Writer unchanged.

## v1.43.0 — Green phantom traffic rows

CDR tables (traffic / geography / operators / raw) paint phantom rows green (`bg-green-200`) instead of gray. Month and enrich XLSX use the same fill (`#BBF7D0`). Classification is unchanged: both billing numbers filled, both sides «-». Parking stays blue; call-error stays light red.

## v1.42.0 — Parking checkbox on CDR tables

CDR toolbar (traffic / geography / operators / raw) adds «Паркинг» next to «Фантомный трафик» and «Ошибки звонков». It keeps rows classified as parking-known: «Объект набора» is `Service_Parking` and side A or B is a known description. Combines with the other two flags by OR; reset and column facets keep the flag.

## v1.41.0 — Blue parking rows with a known side

CDR tables (traffic / geography / operators / raw) paint a row blue when «Объект набора» is exactly `Service_Parking` and side A or side B is a known catalog description. Phantom stays gray (both sides «-»); call-error stays light red. Month and enrich XLSX use the same blue fill (`#BFDBFE`). No new toolbar filter.

## v1.40.0 — Unregistered rows on Registrations

«Регистрации» paints `Unregistered` rows with the same light red as «Транки с регистрацией» (`bg-destructive/10`; selected stays `bg-destructive/20`). The «Не зарегистрирован» badge is saturated red (`bg-red-600`), pairing the green Registered badge. XLSX uses the same `#FEE2E2` row fill as phones. Filters, poll, and API are unchanged.

## v1.39.0 — Unregistered checkbox on Registrations

«Регистрации» gets the same toolbar checkbox «Без регистрации» as «Телефонные номера»: one click keeps `reg_current` rows with status Unregistered. List and facets share `unregisteredOnly` (AND with phone search and column filters). Reset, infinite scroll, and poll keep the flag. XLSX export stays a full snapshot.

## v1.38.1 — Drop the detail page footnote

`/detail` no longer shows the operator explainer under the table (client = Описание, independent slices, parking ⊂ incoming, totals ≠ unique CDRs).

## v1.38.0 — Client traffic detail after raw CDR

«Детализация» (`/detail`, `phones:read`) sits in CDR nav after «Сырые данные». One row per current catalog **Описание** (all its endpoint numbers). Month switcher; independent slices: incoming (B-number), outgoing `PSTN_*_Local`, incoming parking (`Service_Parking` on B), external `Trunk_*`, long-distance `PSTN_*_LDC` / `_OLD`. Same call can be outgoing for A and incoming for B. Minutes are per-call `CEIL(CEIL(ms/1000)/60)`. Sort the full table (client A–Z, or a group by minutes desc); infinite scroll 100; sticky header; «Итого» from the whole snapshot; zeros are «-». Client column is at least 250px and sized to the longest name. SQL joins trimmed catalog numbers to `bill_ani` / `bill_dnis` (not `side_*`). No new tables or indexes.

## v1.37.3 — Stats totals bold; platforms table matches SIP chrome

All «Итого» cells on `/stats` are bold. **Технологические платформы** uses the same two-level header and column widths as the SIP tables: **Входящий трафик** / **Исходящий трафик** × Звонки/Минуты (name 210px, metrics 90px). Minutes stay bold; «Итого» minute cells stay yellow.

## v1.37.2 — Fixed SIP stats column widths

«Присоединение» / «SIP-транк» are 210px; every «Звонки» and «Минуты» column is 90px (`table-fixed` + colgroup). Platforms table is unchanged.

## v1.37.1 — Jobs expanded message

Successful job rows no longer expand to empty «Сообщение» / «Код выхода». The panel writes a short operator sentence from counters and `meta`. Zero `cdr.sides.refresh` reads as «Без изменений»; enrich stats are Russian (кэш / запросы).

## v1.37.0 — Readable Jobs results

«Задачи» shows human action names and operator-facing result lines. `GET /api/jobs` returns sanitized `meta`; the summary uses per-action counter meaning (import skipped rows are «уже в базе», VoIPmonitor skip/empty-queue are not a silent success). Expanded row lists whitelisted details, not raw JSON.

## v1.36.0 — VoIPmonitor match findFirst flake; Jobs status filter

`voipmonitor.match` no longer dies on the Prisma `cdrRecord.findFirst` existence-check (same predicate is raw SQL + a short transient retry). Jobs list probes cannot 500 `GET /api/jobs`; `errorMessage` is truncated on read; the status filter uses one request and a successful poll clears the red banner.

## v1.35.0 — Grouped SIP stats; minutes highlight; table chrome

«Внешняя нумерация» uses the same two-level header as ТфОП (Входящий/Исходящий трафик, Входящий паркинг, Фантомный трафик × Звонки/Минуты) **without Межгород**. Minutes on both SIP tables are bold; «Итого» minute cells are bright yellow. Data tables (stats, storage, API keys) have no `rounded-md border` card — same chrome as CDR traffic.

## v1.34.0 — Join Local/LDC PSTN rows on ТфОП stats

«Присоединения к ТфОП» uses a two-level header (Присоединение + grouped Звонки/Минуты). One row per logical `PSTN_*` name with `_Local`/`_LDC` stripped. Incoming / outgoing / incoming parking / phantom come from `*_Local` or unsuffixed `PSTN_*`. **Межгород** is outgoing calls/minutes of the paired `PSTN_*_LDC` only. The separate LDC table is gone. `GET /api/stats` drops `pstnLdc` and adds `ldcCalls`/`ldcMinutes` on `pstnTfop` rows. Parking formula is unchanged (`src` SIP trunk → `Service_Parking`).

## v1.33.0 — Incoming parking and phantom columns on SIP stats

«Статистика» table order: ТфОП, внешняя нумерация, LDC, platforms. ТфОП and внешняя нумерация add **Входящий паркинг** / **Минуты паркинга** / **Фантомный трафик** / **Минуты фантома**. Parking = initiating SIP trunk (`PSTN_` / `Trunk_`) and terminating `Service_Parking`. Phantom = parking plus both stored sides «-» (not the `/traffic` phantom filter). Empty cells stay «-».

## v1.32.0 — Split SIP stats tables; dash for empty counts

«Статистика» splits SIP trunks into **Присоединения к ТфОП** (`PSTN_*` except `_LDC`, including `_Local` and unsuffixed), **Междугородняя и международная связь** (`PSTN_*_LDC`), and **Внешняя нумерация** (`Trunk_*`). Empty call/minute cells (including totals) show «-», not `0`. Platforms table is unchanged.

## v1.31.0 — CDR statistics; storage seconds and billable minutes

«Статистика» (`/stats`, `phones:read`) sits in admin nav between Настройки and Хранение данных. Month switcher plus two summaries: SIP trunks (`PSTN_` / `Trunk_`) and platforms (`Service_` / `Platform_`). Initiating device → inbound, terminating → outbound; a call that matches several categories is counted in each. Minutes are `CEIL(CEIL(ms/1000)/60)` per call (same as XLSX). `/storage` adds **Кол-во секунд** (`SUM` of per-call `CEIL(ms/1000)`) and uses the same per-call minutes — not total seconds / 60.

## v1.30.0 — CDR month storage

Admin «Хранение данных» (`/storage`, `settings:write`) lists stored CDR months (calls + minutes) and deletes only the oldest complete UTC month, one at a time (`cdr.purge.month`). Current month is never deletable. Batched `DELETE` on `cdr_date LIKE`; month dropdown counts come from a 60s cache of `GROUP BY left(cdr_day, 7)`. Import rejects rows without civil date/time; poison/hold files are listed on «Сырые данные». Purge will not start while `cdr.import` is in flight; rows of the purge target month are held in the inbox (not unlinked) until the job finishes.

## v1.29.1 — GHCR typecheck

Job runtime reads `replay` only after narrowing the processor union so `next build` on GHCR succeeds.

## v1.29.0 — CDR side labels follow the phones catalog

«Сторона А/В» in traffic still search the whole selected month on stored `side_*`. When a phone’s Описание appears or changes, job `cdr.sides.refresh` writes the new label onto matching `bill_ani` / `bill_dnis` (all months). Settings toggle + interval; first run ~15s after deploy if no snapshot yet; always runs after a successful `phones.sync` or `cdr.import`. Empty catalog does not wipe sides. Facets and filters stay unchanged.

## v1.28.0 — Time sort in Date context; fewer facet reloads

Time sort is server `ORDER BY cdr_date, cdr_id` (full UTC chronology for the month, not clock-across-days). The first Time click (desc) matches the default list and does not refetch. Header facet menus (traffic / phones / regs) do not reload when only the open column’s chips change or the parent re-renders.

## v1.27.1 — GHCR typecheck

ExcelJS `Row.values` is a union; the Date/Time header assertion now reads cells via `getCell` so `next build` on GHCR succeeds.

## v1.27.0 — Time sort and Date facet order

Time on traffic / geography / operators sorts by clock (`cdr_time`, then `cdr_date`, `cdr_id`) with up/down only — no facet menu. Date facet chips stay in increasing calendar order. Enrich and month XLSX write **Дата** / **Время** instead of «Время звонка»; billing-miss labels are blue in the table and XLSX. `/raw` still has a single `cdr_date`.

## v1.26.0 — CDR date and time columns

Traffic / geography / operators replace «Время звонка» with **Дата** (`30.08.2026`) and **Время** (`14:22:52`). Import writes `cdr_day` / `cdr_time` from `cdr_date` (same slice as the SQL backfill). Mutual column facets stay AND/OR/`excludeColumn`. Phantom rows are darker gray; call-error rows are a stronger red. `/raw` and month XLSX keep a single `cdr_date`.

## v1.25.0 — phantom traffic and empty billing numbers

CDR tables (traffic / geography / operators / raw) color phantom rows gray (both billing numbers filled, both sides «-») and call-error rows red (both `bill_ani` / `bill_dnis` exactly `""`). Toolbar checkboxes filter those classes together with month, phone search, and column facets. Header-menu search for «пусто» finds the empty-string group. Month and enrich XLSX fill the same rows.

## v1.24.0 — case-insensitive traffic search

Header-menu facet search and the toolbar phone search on traffic / geography / operators / raw use Prisma `contains` with `mode: "insensitive"`. Phones and registrations facet search already compared via `toLowerCase()`.

## v1.23.0 — CDR month switch clears column filters; facet search matches the table

Changing the traffic / geography / operators / raw month `<select>` clears column facet chips (phone search stays). Header-menu search for `cdr_date` and duration accepts the on-screen text (`28.12.2026`, `10` seconds), not only the raw stored string.

## v1.22.0 — parked VoIPmonitor hint and two traffic saves

On «Задачи» exhausted VoIPmonitor misses (sentinel `next_attempt_at`) leave the yellow banner. Open leftovers stay `total − with URL − parked`; the due queue is a raw `SELECT 1` (v1.36.0). Parked count is a muted hint on the status filter row (`Не найдены в VoIPmonitor: N`).

On «Телефонный трафик» «Сохранить данные» writes one month sheet; «Сохранить расширенные данные» keeps month + «Детализация». Enrich «Обогащение данных» still writes two sheets. Repeat `cdrAt` sync skips already-aligned rows.

## v1.21.0 — save traffic XLSX for the selected month

On «Телефонный трафик» one button «Сохранить данные» exported the two-sheet enrich XLSX for the UTC calendar month currently selected in the dropdown. The first sheet is named after that month (no «неполный» suffix). v1.22.0 split that into basic (one sheet) and extended (two sheets).

## v1.20.0 — CDR calendar month switcher

Traffic, operators, geography and raw share a month `<select>` on the phone-search row (right-aligned, «Август 2026 года»). Default / refresh / reset is the current UTC calendar month of `cdr_date`. Phone search and column facets AND with that month; the option list is a cheap MIN/MAX calendar, not DISTINCT on every keystroke.

## v1.19.2 — CDR UI after VoIPmonitor queue filter

Exhausted «not found» rows park on a far-future `next_attempt_at` instead of a `LIKE` on `evidence_json`. Matcher and Jobs stop scanning `cdr_records` on every tick, so traffic / geography / operators / raw stay responsive. v1.22.0 hides parked leftovers from the yellow banner (`total − with URL − parked`) and shows them as a quiet filter-row hint.

## v1.19.1 — GHCR typecheck

Jobs poll timer is a DOM `number`, matching «Телефонный трафик», so `next build` on GHCR succeeds.

## v1.19.0 — share exact VoIPmonitor links

Exact Call-ID match writes a Calltrace URL even if another Satel row already claimed that VM call. «Not found» misses stop after 12 attempts so `/jobs` does not spin; the Jobs list and enrich banner refresh while the tab is visible.

## v1.18.0 — separate phones/groups schedule

Registrations keep `regsPollEnabled` / `regsPollIntervalSec`. Phones and incoming groups use `exportSyncEnabled` / `exportSyncIntervalSec` (one load at a time, alternating). The two loops do not share a tick. Default export interval is 300s and off until enabled.

## v1.17.0 — scheduled phones/groups and Jobs enrich banner

Settings «Регулярная загрузка» now also schedules `phones.sync` and `groups.sync` on the same interval (one load at a time, alternating). `/jobs` shows PSTN/GeoIP backlog next to VoIPmonitor. Traffic inbox banner waits for two or more pending files so a single in-flight import stays quiet.

## v1.16.1 — match visibility and PSTN retry

Successful VoIPmonitor matches always write at least `legs.in` (conf-only / unclassified fallback no longer leave Calltrace empty). VM rows without `cdrId` are reserved by `callId|callDate` so two CDRs cannot share one call. PSTN live API errors no longer fake a not-found hit, so `enrichedAt` stays null and backfill retries.

## v1.16.0 — VoIPmonitor in/out legs

Matcher stores both Satel signaling legs (in/out Call-ID) as official `fcallid` links. `/raw` shows **VoIPmonitor In/Out** after `cdr_id`; «Телефонный трафик» shows **Calltrace In/Out** after «Код завершения». Migration adds `voipmonitor_legs` and deletes existing links so `voipmonitor.match` re-enriches the archive.

## v1.15.0 — VoIPmonitor match throughput

Hour fetch runs 10 parallel `getVoipCalls` slices; archive first pass skips Call-ID probes; fallback no longer verifies via extra API; links are written in one SQL upsert per chunk. One live hour, then archive hours until the 2-minute job budget. Job meta records fetch/probe/match timings.

## v1.14.2 — traffic export directory

Create `/app/data/traffic-export` in the image (owned by `nextjs`) and mount `reg_traffic_export`. Fixes EACCES on month XLSX export.

## v1.14.1 — GHCR typecheck

`formatCount` rejects `null`; CDR import summary now passes a number so Docker/GHCR build succeeds.

## v1.14 — month traffic XLSX export _(superseded by v1.21.0 / v1.22.0)_

Historical: two buttons exported the previous full month or the current incomplete month (Settings timezone). v1.21.0 replaced that with one «Сохранить данные» button for the UTC calendar month selected in the dropdown (no «неполный» suffix). v1.22.0 split basic vs extended sheets. Live `cdr_records`; PSTN/GeoIP gaps filled from cache/API without overwriting stored fields. Progress modal with stages; sheet named after the month.

## v1.13 — operator counts, duration, live loops

Grouped integer counts with U+202F. Softswitch `elapsed_time` is milliseconds: traffic / geography / operators show ceiled seconds after «Переадресация»; VoIPmonitor matcher uses the same conversion. Nav footer shows `v{package.json}`. Isolated live-loop fixes: groups 409 `reason`, empty snapshot vs live table only, FTP save keeps timezone, traffic poll while the tab is visible, enrich resume on 409/412.

## v1.12 — VoIPmonitor links

Isolated matcher in Reg (no Collector runtime). Settings credentials → job `voipmonitor.match` → `cdr_voipmonitor_links` → column **VoIPmonitor** on `/raw` (after `cdr_id`) and `/traffic` (after «Код завершения»). `/jobs` shows unenriched count while backlog remains. Official `fcallid` URL only after confirmed match; archive backfill + retry.

## Goals delivered

1. **Deployment readiness** — Dockerfile multi-stage (`migrator` + `runner`), compose with `db` → `migrate` → `app`, healthchecks, NPM/`proxy` notes, single-replica guidance
2. **Environment validation** — stronger `.env.example`; production rejects placeholder `BETTER_AUTH_SECRET` / example `APP_ENCRYPTION_KEY`; startup validates env; clearer messages
3. **Scheduler safety** — in-process loop always-on; enablement is Settings `regsPollEnabled` only; docs forbid multi-replica polling
4. **Backup / restore** — `docs/backup-and-restore.md` + `scripts/backup-db.sh` (`npm run backup:db`)
5. **Smoke / acceptance** — `docs/smoke-tests.md` + `scripts/smoke-check.sh` (`npm run smoke`)
6. **Hardening polish** — security headers; Better Auth `trustedOrigins` + secure cookies on HTTPS; readiness omits internal details in production; platform baseline ensured on startup
7. **Go-live checklist** — `docs/production-checklist.md`

## Operator surfaces added/updated

| Item                                                       | Purpose                                                        |
| ---------------------------------------------------------- | -------------------------------------------------------------- |
| `migrate` compose service                                  | `prisma migrate deploy` and CDR category backfill before `app` |
| Baseline migration `prisma/migrations/20260806100000_init` | Production schema apply path                                   |
| `/api/healthz` / `/api/readyz`                             | Liveness; env+DB readiness                                     |
| Startup instrumentation                                    | Env assert → baseline seed → admin bootstrap → scheduler eval  |
| `docs/production-checklist.md`                             | Full go-live list + must-not-do                                |
| `docs/backup-and-restore.md`                               | `pg_dump` / restore / encryption key                           |
| `docs/smoke-tests.md`                                      | Automated + UI acceptance                                      |

## Explicitly NOT done in Phase 7

- Leader election / multi-replica safe scheduling
- Enabling auto-poll by default in Settings (`regsPollEnabled` stays false until operator opts in)
- Automated backup daemons / offsite sync products
- Full CSP redesign or WAF
- New business modules or UI redesigns

## Backend architecture unchanged

Allowlist poll path, anti-overlap, SSH key masking, CSRF/rate limits, and Phase 4–6 APIs/UI contracts are unchanged. Phase 7 is ops/deploy polish only.
