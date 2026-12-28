<img src="core/assets/inlet-mark.svg" alt="Rosetta Inlet" width="72">

# Rosetta Inlet

Data ingestion for Rosetta Studio. An **Inlet connection** reads data from a **source** (a database file, an API, a SaaS app) and writes it as tables into one of your **Studio connections**, where dbt picks it up. Each connection syncs the streams you pick, full refresh or incremental, when you press **Sync now** or on a schedule.

This folder is the registry's section for Inlet, next to the database extensions in [`extensions/`](../extensions). Its category is **Ingestion** (`ingestion` in each `package.json` and in `registry.json`); the database extensions are **Database** (`database`).

<!-- inlet-list start: built by `npm run lists` from each inlet/<folder>/listing.json; edit those, not this table -->
| Extension | Id | Folder | What it is |
|---|---|---|---|
| [Rosetta Inlet](core) | `rosetta-studio.inlet` | `inlet/core` | The core: the protocol, the connector kit, the sync engine, the Studio connection destination and the Inlet screen |
| [Inlet source: 15Five](source-15five) | `rosetta-studio.inlet-source-15five` | `inlet/source-15five` | Reads the users, groups, check-ins, High Fives and objectives of a 15Five company (a config file) |
| [Inlet source: 46elks](source-46elks) | `rosetta-studio.inlet-source-46elks` | `inlet/source-46elks` | 46elks account, numbers, SMS, MMS and calls (incremental) (a config file) |
| [Inlet source: Accelo](source-accelo) | `rosetta-studio.inlet-source-accelo` | `inlet/source-accelo` | Accelo companies, contacts, projects, tickets and staff (a config file) |
| [Inlet source: ActiveCampaign](source-activecampaign) | `rosetta-studio.inlet-source-activecampaign` | `inlet/source-activecampaign` | Reads contacts, list subscriptions, deals, pipelines, deal stages, accounts, lists, tags, campaigns, automations and users of an ActiveCampaign account (a config file) |
| [Inlet source: Acuity Scheduling](source-acuity) | `rosetta-studio.inlet-source-acuity` | `inlet/source-acuity` | Acuity Scheduling appointments, calendars, appointment types and intake forms (a config file) |
| [Inlet source: AdGuard Home](source-adguard-home) | `rosetta-studio.inlet-source-adguard-home` | `inlet/source-adguard-home` | AdGuard Home DNS query log, clients, filter lists, rewrites and statistics (a config file) |
| [Inlet source: Adyen](source-adyen) | `rosetta-studio.inlet-source-adyen` | `inlet/source-adyen` | Reads company and merchant accounts, stores, payment terminals and terminal actions, webhooks, payment method settings, users and API credentials of an Adyen account and, for a balance platform, its transactions and transfers. Adyen's APIs do not list payments (a config file) |
| [Inlet source: Affinity](source-affinity) | `rosetta-studio.inlet-source-affinity` | `inlet/source-affinity` | Affinity lists, list entries, people, organizations, opportunities and notes (a config file) |
| [Inlet source: Affise](source-affise) | `rosetta-studio.inlet-source-affise` | `inlet/source-affise` | Affise offers, partners and conversions (a config file) |
| [Inlet source: AfterShip](source-aftership) | `rosetta-studio.inlet-source-aftership` | `inlet/source-aftership` | Reads the trackings, checkpoints and couriers of an AfterShip account (a config file) |
| [Inlet source: Agile CRM](source-agile-crm) | `rosetta-studio.inlet-source-agile-crm` | `inlet/source-agile-crm` | Agile CRM contacts, companies, deals and users (a config file) |
| [Inlet source: Aha!](source-aha) | `rosetta-studio.inlet-source-aha` | `inlet/source-aha` | Aha! features, ideas, releases and workspaces (a config file) |
| [Inlet source: Airbrake](source-airbrake) | `rosetta-studio.inlet-source-airbrake` | `inlet/source-airbrake` | Airbrake projects, error groups with their notices, and deploys (a config file) |
| [Inlet source: Aircall](source-aircall) | `rosetta-studio.inlet-source-aircall` | `inlet/source-aircall` | Reads the calls, users, numbers, teams, contacts and tags of an Aircall account (a config file) |
| [Inlet source: Airtable](source-airtable) | `rosetta-studio.inlet-source-airtable` | `inlet/source-airtable` | Reads bases, tables with their fields, and the records of every table from Airtable (a config file) |
| [Inlet source: Aiven](source-aiven) | `rosetta-studio.inlet-source-aiven` | `inlet/source-aiven` | Aiven projects, services, project members, VPCs and integration endpoints (a config file) |
| [Inlet source: Akaunting](source-akaunting) | `rosetta-studio.inlet-source-akaunting` | `inlet/source-akaunting` | Akaunting accounts, categories, contacts, items, invoices, bills, transactions, taxes and currencies (a config file) |
| [Inlet source: Alchemer](source-alchemer) | `rosetta-studio.inlet-source-alchemer` | `inlet/source-alchemer` | Alchemer surveys, survey responses and contact lists (a config file) |
| [Inlet source: Alertmanager](source-alertmanager) | `rosetta-studio.inlet-source-alertmanager` | `inlet/source-alertmanager` | Alertmanager alerts, silences and alert groups (a config file) |
| [Inlet source: Algolia](source-algolia) | `rosetta-studio.inlet-source-algolia` | `inlet/source-algolia` | Reads the indices, daily search counts, top searches and API logs of an Algolia application, and the records of one index (a config file) |
| [Inlet source: Amazon S3](source-s3) | `rosetta-studio.inlet-source-s3` | `inlet/source-s3` | Reads CSV and JSON files from an S3 bucket or an S3-compatible store |
| [Inlet source: Amplitude](source-amplitude) | `rosetta-studio.inlet-source-amplitude` | `inlet/source-amplitude` | Reads events, event types, annotations, cohorts and daily active users, new users and session length of an Amplitude project (a config file, with hooks) |
| [Inlet source: Apache Airflow](source-apache-airflow) | `rosetta-studio.inlet-source-apache-airflow` | `inlet/source-apache-airflow` | Apache Airflow DAGs, DAG runs, task instances, pools and import errors (a config file) |
| [Inlet source: api.video](source-api-video) | `rosetta-studio.inlet-source-api-video` | `inlet/source-api-video` | api.video videos, live streams, players and webhooks (a config file) |
| [Inlet source: Apollo](source-apollo) | `rosetta-studio.inlet-source-apollo` | `inlet/source-apollo` | Reads contacts, accounts, deals, sequences, tasks, users, email accounts, lists, stages and, if you choose, calls of an Apollo.io team (a config file) |
| [Inlet source: Appcues](source-appcues) | `rosetta-studio.inlet-source-appcues` | `inlet/source-appcues` | Appcues flows, checklists, pins and segments (a config file) |
| [Inlet source: AppVeyor](source-appveyor) | `rosetta-studio.inlet-source-appveyor` | `inlet/source-appveyor` | AppVeyor projects and build history (a config file) |
| [Inlet source: Appwrite](source-appwrite) | `rosetta-studio.inlet-source-appwrite` | `inlet/source-appwrite` | Appwrite users, teams, databases, collections, buckets and functions (a config file) |
| [Inlet source: Argo CD](source-argo-cd) | `rosetta-studio.inlet-source-argo-cd` | `inlet/source-argo-cd` | Argo CD applications, deployment history, projects, clusters and repositories (a config file) |
| [Inlet source: Argo Workflows](source-argo-workflows) | `rosetta-studio.inlet-source-argo-workflows` | `inlet/source-argo-workflows` | Argo Workflows workflows, workflow templates, cron workflows and archived workflows (a config file) |
| [Inlet source: Asana](source-asana) | `rosetta-studio.inlet-source-asana` | `inlet/source-asana` | Reads workspaces, users, teams, projects, sections, tasks and tags from Asana (a config file) |
| [Inlet source: Ashby](source-ashby) | `rosetta-studio.inlet-source-ashby` | `inlet/source-ashby` | Reads the candidates, applications, jobs, offers, users, departments, locations and sources of an Ashby account (a config file) |
| [Inlet source: Atera](source-atera) | `rosetta-studio.inlet-source-atera` | `inlet/source-atera` | Atera customers, contacts, agents, tickets and alerts (a config file) |
| [Inlet source: Attio](source-attio) | `rosetta-studio.inlet-source-attio` | `inlet/source-attio` | Reads people, companies, deals, list entries, notes, tasks, workspace members, objects, lists and the records of custom objects you name from an Attio workspace (a config file) |
| [Inlet source: Audiobookshelf](source-audiobookshelf) | `rosetta-studio.inlet-source-audiobookshelf` | `inlet/source-audiobookshelf` | Audiobookshelf libraries, books and podcasts, authors, collections, listening sessions and progress (a config file) |
| [Inlet source: Auth0](source-auth0) | `rosetta-studio.inlet-source-auth0` | `inlet/source-auth0` | Reads users, the tenant log, applications, connections, APIs, roles, organizations, organization members and actions of an Auth0 tenant (a config file, with hooks) |
| [Inlet source: authentik](source-authentik) | `rosetta-studio.inlet-source-authentik` | `inlet/source-authentik` | authentik users, groups, applications, providers and events (audit log) (a config file) |
| [Inlet source: Avalara AvaTax](source-avalara) | `rosetta-studio.inlet-source-avalara` | `inlet/source-avalara` | Reads the companies, transactions, customers, items and nexus of an Avalara AvaTax account (a config file) |
| [Inlet source: AWeber](source-aweber) | `rosetta-studio.inlet-source-aweber` | `inlet/source-aweber` | Reads the accounts, lists, subscribers and sent broadcasts of an AWeber login (a config file) |
| [Inlet source: AWX](source-awx) | `rosetta-studio.inlet-source-awx` | `inlet/source-awx` | AWX organizations, inventories, hosts, projects, job templates and jobs (a config file) |
| [Inlet source: Azure DevOps](source-azure-devops) | `rosetta-studio.inlet-source-azure-devops` | `inlet/source-azure-devops` | Reads projects, teams, team iterations, Git repositories, pull requests, commits, pushes, pipeline definitions, completed builds, work items and users of an Azure DevOps organization (a config file, with hooks) |
| [Inlet source: Backlog](source-backlog) | `rosetta-studio.inlet-source-backlog` | `inlet/source-backlog` | Backlog issues, projects and users (a config file) |
| [Inlet source: BambooHR](source-bamboohr) | `rosetta-studio.inlet-source-bamboohr` | `inlet/source-bamboohr` | Reads employees, job and compensation history, time off and users of a BambooHR company (a config file, with hooks) |
| [Inlet source: Banco Central do Brasil](source-banco-central-do-brasil) | `rosetta-studio.inlet-source-banco-central-do-brasil` | `inlet/source-banco-central-do-brasil` | Banco Central do Brasil SGS series values and PTAX exchange rate quotes (incremental on the day), and the list of currencies (a config file) |
| [Inlet source: Bank of Canada Valet](source-bank-of-canada) | `rosetta-studio.inlet-source-bank-of-canada` | `inlet/source-bank-of-canada` | Bank of Canada Valet observations of chosen series (incremental on the day), and the lists of series and groups (a config file, with hooks) |
| [Inlet source: Bannerbear](source-bannerbear) | `rosetta-studio.inlet-source-bannerbear` | `inlet/source-bannerbear` | Bannerbear templates, images, videos, animated GIFs and collections (a config file) |
| [Inlet source: Baremetrics](source-baremetrics) | `rosetta-studio.inlet-source-baremetrics` | `inlet/source-baremetrics` | Baremetrics data sources, customers, subscriptions and plans (a config file) |
| [Inlet source: Basecamp](source-basecamp) | `rosetta-studio.inlet-source-basecamp` | `inlet/source-basecamp` | Reads projects, people, to-do lists, to-dos, messages, comments, documents, uploads, schedule entries, card table cards and check-in answers of a Basecamp account (a config file, with hooks) |
| [Inlet source: Baserow](source-baserow) | `rosetta-studio.inlet-source-baserow` | `inlet/source-baserow` | Baserow tables, fields and rows (a config file) |
| [Inlet source: Bazaarvoice](source-bazaarvoice) | `rosetta-studio.inlet-source-bazaarvoice` | `inlet/source-bazaarvoice` | Bazaarvoice reviews, questions, answers and products (a config file, with hooks) |
| [Inlet source: Beamer](source-beamer) | `rosetta-studio.inlet-source-beamer` | `inlet/source-beamer` | Beamer changelog posts, feature requests and NPS answers (a config file) |
| [Inlet source: beehiiv](source-beehiiv) | `rosetta-studio.inlet-source-beehiiv` | `inlet/source-beehiiv` | Reads the subscriptions, posts, segments and custom fields of a beehiiv publication (a config file) |
| [Inlet source: Benchmark Email](source-benchmark-email) | `rosetta-studio.inlet-source-benchmark-email` | `inlet/source-benchmark-email` | Benchmark Email contact lists, contacts and emails (a config file) |
| [Inlet source: Better Stack](source-better-stack) | `rosetta-studio.inlet-source-better-stack` | `inlet/source-better-stack` | Reads the monitors, heartbeats, incidents, monitor groups and status pages of a Better Stack Uptime team (a config file) |
| [Inlet source: Bexio](source-bexio) | `rosetta-studio.inlet-source-bexio` | `inlet/source-bexio` | Bexio contacts, invoices, orders, quotes and articles (a config file) |
| [Inlet source: Big Cartel](source-big-cartel) | `rosetta-studio.inlet-source-big-cartel` | `inlet/source-big-cartel` | Big Cartel orders, products and categories (a config file) |
| [Inlet source: BigCommerce](source-bigcommerce) | `rosetta-studio.inlet-source-bigcommerce` | `inlet/source-bigcommerce` | Reads products, variants, categories, brands, customers, subscribers, orders, order line items and coupons of a BigCommerce store (a config file) |
| [Inlet source: BILL (Bill.com)](source-bill-com) | `rosetta-studio.inlet-source-bill-com` | `inlet/source-bill-com` | Reads the vendors, customers, bills, invoices, payments and chart of accounts of a BILL (Bill.com) organization (a config file, with hooks) |
| [Inlet source: Bitbucket](source-bitbucket) | `rosetta-studio.inlet-source-bitbucket` | `inlet/source-bitbucket` | Reads repositories, projects, members, pull requests, issues, commits, pipelines and branches of a Bitbucket Cloud workspace (a config file) |
| [Inlet source: Bitget](source-bitget) | `rosetta-studio.inlet-source-bitget` | `inlet/source-bitget` | Bitget spot trading pairs, coins and 24-hour tickers, and candles of chosen pairs (incremental on the open time) (a config file, with hooks) |
| [Inlet source: Bitly](source-bitly) | `rosetta-studio.inlet-source-bitly` | `inlet/source-bitly` | Bitly organizations, groups, links, campaigns, channels and QR codes (a config file) |
| [Inlet source: BitMEX](source-bitmex) | `rosetta-studio.inlet-source-bitmex` | `inlet/source-bitmex` | BitMEX instruments, funding rate history and daily trade buckets of chosen contracts (a config file) |
| [Inlet source: Bitrise](source-bitrise) | `rosetta-studio.inlet-source-bitrise` | `inlet/source-bitrise` | Bitrise apps, builds, pipelines and organizations (a config file) |
| [Inlet source: Bitrix24](source-bitrix24) | `rosetta-studio.inlet-source-bitrix24` | `inlet/source-bitrix24` | Bitrix24 deals, leads, contacts, companies, activities, tasks and users (a config file) |
| [Inlet source: Bitso](source-bitso) | `rosetta-studio.inlet-source-bitso` | `inlet/source-bitso` | Bitso order books, current tickers and public trades of chosen books (a config file) |
| [Inlet source: Bitwarden](source-bitwarden) | `rosetta-studio.inlet-source-bitwarden` | `inlet/source-bitwarden` | Bitwarden organization members, groups, collections, policies and event logs, through the Public API (a config file) |
| [Inlet source: Blockchair](source-blockchair) | `rosetta-studio.inlet-source-blockchair` | `inlet/source-blockchair` | Blockchair network stats and blocks of chosen blockchains (Bitcoin, Ethereum, Litecoin and more) (a config file) |
| [Inlet source: Bloomerang](source-bloomerang) | `rosetta-studio.inlet-source-bloomerang` | `inlet/source-bloomerang` | Bloomerang constituents, transactions, funds, campaigns, appeals and interactions (a config file) |
| [Inlet source: Bonusly](source-bonusly) | `rosetta-studio.inlet-source-bonusly` | `inlet/source-bonusly` | Bonusly bonuses, users and redemptions (a config file) |
| [Inlet source: BookStack](source-bookstack) | `rosetta-studio.inlet-source-bookstack` | `inlet/source-bookstack` | BookStack shelves, books, chapters, pages and attachments (a config file) |
| [Inlet source: Box](source-box) | `rosetta-studio.inlet-source-box` | `inlet/source-box` | Reads users, groups, group memberships, the files, folders and web links under a folder, folder collaborations, trashed items, enterprise events, webhooks, retention policies and metadata templates of a Box enterprise. Metadata only, never file contents (a config file, with hooks) |
| [Inlet source: Braintree](source-braintree) | `rosetta-studio.inlet-source-braintree` | `inlet/source-braintree` | Reads transactions, refunds, disputes, customers, subscriptions and merchant accounts of a Braintree gateway (a config file, with hooks) |
| [Inlet source: Braze](source-braze) | `rosetta-studio.inlet-source-braze` | `inlet/source-braze` | Reads the campaigns, Canvases, segments, content blocks and email templates of a Braze workspace (a config file) |
| [Inlet source: Breeze ChMS](source-breeze-chms) | `rosetta-studio.inlet-source-breeze-chms` | `inlet/source-breeze-chms` | Breeze ChMS people, tags, events, funds and contributions (a config file) |
| [Inlet source: Breezy HR](source-breezy-hr) | `rosetta-studio.inlet-source-breezy-hr` | `inlet/source-breezy-hr` | Reads the positions, candidates and pipelines of a Breezy HR company (a config file, with hooks) |
| [Inlet source: Brevo](source-brevo) | `rosetta-studio.inlet-source-brevo` | `inlet/source-brevo` | Reads contacts, lists, folders, email and SMS campaigns, email templates, senders, transactional email events, deals and companies of a Brevo account (a config file) |
| [Inlet source: Brex](source-brex) | `rosetta-studio.inlet-source-brex` | `inlet/source-brex` | Reads users, departments, locations, cost centers, cards, card and business accounts, card statements, card and business account transactions, expenses, budgets, spend limits, vendors and transfers of a Brex account (a config file) |
| [Inlet source: BTCPay Server](source-btcpay-server) | `rosetta-studio.inlet-source-btcpay-server` | `inlet/source-btcpay-server` | BTCPay Server stores, invoices, payment requests and pull payments (a config file) |
| [Inlet source: Buddy.Works](source-buddy) | `rosetta-studio.inlet-source-buddy` | `inlet/source-buddy` | Buddy.Works projects, pipelines, executions, members and groups (a config file) |
| [Inlet source: Bugcrowd](source-bugcrowd) | `rosetta-studio.inlet-source-bugcrowd` | `inlet/source-bugcrowd` | Bugcrowd organizations, programs, targets and submissions (a config file) |
| [Inlet source: BugHerd](source-bugherd) | `rosetta-studio.inlet-source-bugherd` | `inlet/source-bugherd` | BugHerd projects, tasks (changed since the last sync), task columns and users (a config file) |
| [Inlet source: BugSnag](source-bugsnag) | `rosetta-studio.inlet-source-bugsnag` | `inlet/source-bugsnag` | Reads organizations, collaborators, projects, errors, events and releases of the BugSnag organizations a personal auth token can read (a config file) |
| [Inlet source: Bugzilla](source-bugzilla) | `rosetta-studio.inlet-source-bugzilla` | `inlet/source-bugzilla` | Bugzilla bugs, products and components (a config file) |
| [Inlet source: Buildkite](source-buildkite) | `rosetta-studio.inlet-source-buildkite` | `inlet/source-buildkite` | Reads the pipelines, builds, agents, clusters and teams of a Buildkite organization (a config file) |
| [Inlet source: BulkSMS](source-bulksms) | `rosetta-studio.inlet-source-bulksms` | `inlet/source-bulksms` | BulkSMS profile, blocked numbers and messages (incremental) (a config file) |
| [Inlet source: Bundestag DIP](source-bundestag-dip) | `rosetta-studio.inlet-source-bundestag-dip` | `inlet/source-bundestag-dip` | Bundestag DIP proceedings, printed papers, plenary minutes and persons (incremental on the change time) (a config file) |
| [Inlet source: Bunny Stream](source-bunny-stream) | `rosetta-studio.inlet-source-bunny-stream` | `inlet/source-bunny-stream` | Bunny Stream videos and collections (a config file) |
| [Inlet source: Bunny.net](source-bunny) | `rosetta-studio.inlet-source-bunny` | `inlet/source-bunny` | Bunny.net pull zones, storage zones, video libraries and DNS zones (a config file) |
| [Inlet source: Businessmap](source-businessmap) | `rosetta-studio.inlet-source-businessmap` | `inlet/source-businessmap` | Businessmap (Kanbanize) cards, boards, workspaces and users (a config file) |
| [Inlet source: ButterCMS](source-buttercms) | `rosetta-studio.inlet-source-buttercms` | `inlet/source-buttercms` | ButterCMS blog posts, authors, categories, tags and pages (a config file) |
| [Inlet source: Buttondown](source-buttondown) | `rosetta-studio.inlet-source-buttondown` | `inlet/source-buttondown` | Buttondown subscribers, emails and tags (a config file) |
| [Inlet source: Buzzsprout](source-buzzsprout) | `rosetta-studio.inlet-source-buzzsprout` | `inlet/source-buzzsprout` | Buzzsprout podcasts and episodes with play counts (a config file) |
| [Inlet source: Cachet](source-cachet) | `rosetta-studio.inlet-source-cachet` | `inlet/source-cachet` | Cachet status page components, groups, incidents and metrics (a config file) |
| [Inlet source: Cal.com](source-cal-com) | `rosetta-studio.inlet-source-cal-com` | `inlet/source-cal-com` | Reads the bookings, event types, schedules, teams and webhooks of a Cal.com account (a config file) |
| [Inlet source: Calendly](source-calendly) | `rosetta-studio.inlet-source-calendly` | `inlet/source-calendly` | Reads users, memberships, event types, scheduled events and invitees, routing forms and the activity log of a Calendly account (a config file) |
| [Inlet source: Campaign Monitor](source-campaign-monitor) | `rosetta-studio.inlet-source-campaign-monitor` | `inlet/source-campaign-monitor` | Reads clients, lists, segments, templates, sent campaigns and their summaries, opens, clicks and bounces, subscribers and suppression lists of a Campaign Monitor account (a config file, with hooks) |
| [Inlet source: Canny](source-canny) | `rosetta-studio.inlet-source-canny` | `inlet/source-canny` | Reads boards, categories, tags, posts, comments, status changes, users, companies and changelog entries of a Canny account (a config file, with hooks) |
| [Inlet source: Canvas LMS](source-canvas) | `rosetta-studio.inlet-source-canvas` | `inlet/source-canvas` | Canvas LMS accounts, courses, users and enrollments (a config file) |
| [Inlet source: Capsule CRM](source-capsule-crm) | `rosetta-studio.inlet-source-capsule-crm` | `inlet/source-capsule-crm` | Capsule CRM people and organisations, opportunities, projects, tasks, users, pipelines and milestones (a config file) |
| [Inlet source: CBS Statistics Netherlands](source-cbs) | `rosetta-studio.inlet-source-cbs` | `inlet/source-cbs` | CBS StatLine table catalog, and the data properties and rows of chosen tables (a config file) |
| [Inlet source: Chameleon](source-chameleon) | `rosetta-studio.inlet-source-chameleon` | `inlet/source-chameleon` | Chameleon tours, microsurveys, launchers and segments (a config file) |
| [Inlet source: Changedetection.io](source-changedetection) | `rosetta-studio.inlet-source-changedetection` | `inlet/source-changedetection` | Changedetection.io watches, tags, change history and system information (a config file, with hooks) |
| [Inlet source: Chargebee](source-chargebee) | `rosetta-studio.inlet-source-chargebee` | `inlet/source-chargebee` | Reads customers, subscriptions, invoices, credit notes, transactions, the product catalog, coupons and events of a Chargebee site (a config file) |
| [Inlet source: Chargify (Maxio)](source-chargify) | `rosetta-studio.inlet-source-chargify` | `inlet/source-chargify` | Reads the customers, subscriptions, products, invoices and transactions of a Chargify (Maxio Advanced Billing) site (a config file, with hooks) |
| [Inlet source: ChartMogul](source-chartmogul) | `rosetta-studio.inlet-source-chartmogul` | `inlet/source-chartmogul` | Reads the customers (with their MRR and ARR), subscription activities (new business, expansion, contraction, churn, reactivation), plans and data sources of a ChartMogul account (a config file) |
| [Inlet source: Chatwoot](source-chatwoot) | `rosetta-studio.inlet-source-chatwoot` | `inlet/source-chatwoot` | Chatwoot agents, teams, inboxes, contacts, conversations and messages (a config file) |
| [Inlet source: Checkly](source-checkly) | `rosetta-studio.inlet-source-checkly` | `inlet/source-checkly` | Checkly checks, check groups, check statuses, alert channels and maintenance windows (a config file) |
| [Inlet source: Checkmk](source-checkmk) | `rosetta-studio.inlet-source-checkmk` | `inlet/source-checkmk` | Checkmk hosts, folders, host groups and host and service states (a config file) |
| [Inlet source: Circle](source-circle) | `rosetta-studio.inlet-source-circle` | `inlet/source-circle` | Reads the members, spaces, posts, comments and events of a Circle community (a config file) |
| [Inlet source: CircleCI](source-circleci) | `rosetta-studio.inlet-source-circleci` | `inlet/source-circleci` | Reads projects, pipelines, workflows, jobs, schedules, contexts and their environment variable names, project environment variable names, workflow insights and your collaborations from CircleCI (a config file, with hooks) |
| [Inlet source: Cisco Meraki](source-meraki) | `rosetta-studio.inlet-source-meraki` | `inlet/source-meraki` | Cisco Meraki organizations, networks, devices, device statuses, inventory, admins and configuration changes (a config file) |
| [Inlet source: Civo](source-civo) | `rosetta-studio.inlet-source-civo` | `inlet/source-civo` | Civo instances, Kubernetes clusters, networks, firewalls, volumes and load balancers (a config file) |
| [Inlet source: Clerk](source-clerk) | `rosetta-studio.inlet-source-clerk` | `inlet/source-clerk` | Clerk users, organizations, organization memberships, invitations and allowlist (a config file) |
| [Inlet source: CleverReach](source-cleverreach) | `rosetta-studio.inlet-source-cleverreach` | `inlet/source-cleverreach` | CleverReach groups, receivers, forms and blacklist (a config file) |
| [Inlet source: ClickSend](source-clicksend) | `rosetta-studio.inlet-source-clicksend` | `inlet/source-clicksend` | ClickSend SMS history, inbound SMS, contact lists and contacts (a config file) |
| [Inlet source: ClickUp](source-clickup) | `rosetta-studio.inlet-source-clickup` | `inlet/source-clickup` | Reads workspaces, members, spaces, folders, lists and tasks of a ClickUp workspace (a config file) |
| [Inlet source: Clicky](source-clicky) | `rosetta-studio.inlet-source-clicky` | `inlet/source-clicky` | Clicky visitors, actions and daily visitor and action counts (a config file) |
| [Inlet source: Cliniko](source-cliniko) | `rosetta-studio.inlet-source-cliniko` | `inlet/source-cliniko` | Cliniko patients, appointments, invoices, practitioners, businesses and appointment types (a config file) |
| [Inlet source: Clockify](source-clockify) | `rosetta-studio.inlet-source-clockify` | `inlet/source-clockify` | Reads the user, workspaces, users, user groups, clients, projects, tasks, tags and time entries of a Clockify account (global or a regional server) (a config file) |
| [Inlet source: Clockodo](source-clockodo) | `rosetta-studio.inlet-source-clockodo` | `inlet/source-clockodo` | Clockodo customers, projects, services, users and time entries (a config file) |
| [Inlet source: Close](source-close) | `rosetta-studio.inlet-source-close` | `inlet/source-close` | Reads leads, contacts, opportunities, activities, tasks, users, pipelines and statuses of a Close CRM organization (a config file, with hooks) |
| [Inlet source: Cloudflare](source-cloudflare) | `rosetta-studio.inlet-source-cloudflare` | `inlet/source-cloudflare` | Reads accounts, zones, DNS records, account members, Workers scripts, Pages projects, R2 buckets, load balancers, zone rulesets and audit logs of the Cloudflare accounts an API token can read (a config file) |
| [Inlet source: Cloudinary](source-cloudinary) | `rosetta-studio.inlet-source-cloudinary` | `inlet/source-cloudinary` | Cloudinary images, videos, raw files, folders and account usage (a config file) |
| [Inlet source: Cloudsmith](source-cloudsmith) | `rosetta-studio.inlet-source-cloudsmith` | `inlet/source-cloudsmith` | Cloudsmith repositories, packages, members and teams (a config file) |
| [Inlet source: CloudTalk](source-cloudtalk) | `rosetta-studio.inlet-source-cloudtalk` | `inlet/source-cloudtalk` | CloudTalk calls, contacts and agents (a config file) |
| [Inlet source: Clover](source-clover) | `rosetta-studio.inlet-source-clover` | `inlet/source-clover` | Reads the orders, payments, refunds, customers, items, categories and employees of a Clover merchant (a config file) |
| [Inlet source: Coda](source-coda) | `rosetta-studio.inlet-source-coda` | `inlet/source-coda` | Reads docs, pages, tables and views, their columns, the rows of every table, formulas, controls and, if you choose, sharing permissions from Coda (a config file) |
| [Inlet source: Codacy](source-codacy) | `rosetta-studio.inlet-source-codacy` | `inlet/source-codacy` | Codacy organizations, repositories, repository analysis, issues, pull requests and people (a config file) |
| [Inlet source: Codecov](source-codecov) | `rosetta-studio.inlet-source-codecov` | `inlet/source-codecov` | Codecov repositories with coverage, commits, pull requests, branches and users (a config file) |
| [Inlet source: Coder](source-coder) | `rosetta-studio.inlet-source-coder` | `inlet/source-coder` | Coder users, workspaces, templates, organizations and audit log (a config file) |
| [Inlet source: ConfigCat](source-configcat) | `rosetta-studio.inlet-source-configcat` | `inlet/source-configcat` | ConfigCat products, environments, configs, feature flags, tags and audit log (a config file) |
| [Inlet source: Confluence](source-confluence) | `rosetta-studio.inlet-source-confluence` | `inlet/source-confluence` | Reads spaces, pages, blog posts, footer and inline comments, attachments and labels of a Confluence Cloud site (a config file) |
| [Inlet source: Constant Contact](source-constant-contact) | `rosetta-studio.inlet-source-constant-contact` | `inlet/source-constant-contact` | Reads contacts, contact lists, tags, custom fields, segments, email campaigns and email campaign summaries of a Constant Contact account (a config file, with hooks) |
| [Inlet source: Consul](source-consul) | `rosetta-studio.inlet-source-consul` | `inlet/source-consul` | Consul nodes, service instances, health checks and agent members (a config file) |
| [Inlet source: Contentful](source-contentful) | `rosetta-studio.inlet-source-contentful` | `inlet/source-contentful` | Reads the space, locales, content types and their fields, entries, assets and tags of a Contentful environment, and, if you choose, taxonomy concepts, through the Content Delivery or Content Preview API (a config file) |
| [Inlet source: Contentstack](source-contentstack) | `rosetta-studio.inlet-source-contentstack` | `inlet/source-contentstack` | Contentstack content types, entries and assets (a config file) |
| [Inlet source: Coolify](source-coolify) | `rosetta-studio.inlet-source-coolify` | `inlet/source-coolify` | Coolify projects, servers, applications, databases, services and teams (a config file) |
| [Inlet source: Copper](source-copper) | `rosetta-studio.inlet-source-copper` | `inlet/source-copper` | Reads people, companies, leads, opportunities, projects, tasks, activities, users, pipelines and lookups of a Copper CRM account (a config file) |
| [Inlet source: Cosmic](source-cosmic) | `rosetta-studio.inlet-source-cosmic` | `inlet/source-cosmic` | Cosmic object types, objects and media (a config file) |
| [Inlet source: CourtListener](source-courtlistener) | `rosetta-studio.inlet-source-courtlistener` | `inlet/source-courtlistener` | CourtListener courts, and dockets, opinion clusters and opinions of chosen courts (incremental on the change time) (a config file) |
| [Inlet source: Crisp](source-crisp) | `rosetta-studio.inlet-source-crisp` | `inlet/source-crisp` | Crisp website, operators, conversations, messages and contact profiles (a config file) |
| [Inlet source: Cronitor](source-cronitor) | `rosetta-studio.inlet-source-cronitor` | `inlet/source-cronitor` | Cronitor monitors, groups and environments (a config file) |
| [Inlet source: Crowdin](source-crowdin) | `rosetta-studio.inlet-source-crowdin` | `inlet/source-crowdin` | Crowdin projects, files, source strings, tasks and translation progress (a config file) |
| [Inlet source: Crypto.com Exchange](source-crypto-com) | `rosetta-studio.inlet-source-crypto-com` | `inlet/source-crypto-com` | Crypto.com Exchange instruments, current tickers and candles of chosen instruments (a config file, with hooks) |
| [Inlet source: Culture Amp](source-culture-amp) | `rosetta-studio.inlet-source-culture-amp` | `inlet/source-culture-amp` | Reads the employees, employee demographics, performance cycles and performance evaluations of a Culture Amp account (a config file) |
| [Inlet source: Customer.io](source-customerio) | `rosetta-studio.inlet-source-customerio` | `inlet/source-customerio` | Reads campaigns, campaign actions, newsletters, API-triggered broadcasts, segments and their members, transactional messages, sender identities, snippets, message deliveries and activities of a Customer.io workspace (a config file) |
| [Inlet source: Czech National Bank](source-cnb) | `rosetta-studio.inlet-source-cnb` | `inlet/source-cnb` | Czech National Bank daily exchange rates and monthly rates of other currencies against the koruna (incremental on the day) (a config file, with hooks) |
| [Inlet source: Daily](source-daily) | `rosetta-studio.inlet-source-daily` | `inlet/source-daily` | Daily rooms, recordings, meetings and meeting participants (a config file) |
| [Inlet source: data.gov.sg](source-data-gov-sg) | `rosetta-studio.inlet-source-data-gov-sg` | `inlet/source-data-gov-sg` | data.gov.sg catalog of datasets and collections, and the rows of chosen datasets (a config file) |
| [Inlet source: Datadog](source-datadog) | `rosetta-studio.inlet-source-datadog` | `inlet/source-datadog` | Reads monitors, dashboards, synthetic tests, SLOs, downtimes, incidents, users, roles, teams, hosts, events and, if you choose, Audit Trail events of a Datadog organization (a config file) |
| [Inlet source: DatoCMS](source-datocms) | `rosetta-studio.inlet-source-datocms` | `inlet/source-datocms` | DatoCMS models, fields, records, uploads, collaborators and environments (a config file) |
| [Inlet source: DBnomics](source-dbnomics) | `rosetta-studio.inlet-source-dbnomics` | `inlet/source-dbnomics` | DBnomics data providers, datasets of chosen providers, and chosen series with their observations (a config file, with hooks) |
| [Inlet source: dbt Cloud](source-dbt-cloud) | `rosetta-studio.inlet-source-dbt-cloud` | `inlet/source-dbt-cloud` | dbt Cloud projects, environments, jobs, runs and users (a config file) |
| [Inlet source: Deel](source-deel) | `rosetta-studio.inlet-source-deel` | `inlet/source-deel` | Reads the contracts, people, invoices, payments and legal entities of a Deel organization (a config file) |
| [Inlet source: DefectDojo](source-defectdojo) | `rosetta-studio.inlet-source-defectdojo` | `inlet/source-defectdojo` | DefectDojo product types, products, engagements, tests, findings, endpoints and users (a config file) |
| [Inlet source: DefiLlama](source-defillama) | `rosetta-studio.inlet-source-defillama` | `inlet/source-defillama` | DefiLlama DeFi protocols and TVL, chains, chain TVL history, stablecoins and yield pools (a config file) |
| [Inlet source: Delighted](source-delighted) | `rosetta-studio.inlet-source-delighted` | `inlet/source-delighted` | Reads survey responses, people, unsubscribes and bounces of your Delighted account (a config file) |
| [Inlet source: Dependency-Track](source-dependency-track) | `rosetta-studio.inlet-source-dependency-track` | `inlet/source-dependency-track` | Dependency-Track projects, components, findings, policy violations and policies (a config file) |
| [Inlet source: deSEC](source-desec) | `rosetta-studio.inlet-source-desec` | `inlet/source-desec` | deSEC domains and DNS record sets (a config file) |
| [Inlet source: Deskpro](source-deskpro) | `rosetta-studio.inlet-source-deskpro` | `inlet/source-deskpro` | Deskpro tickets, ticket messages, people, organizations, agents and departments (a config file) |
| [Inlet source: DEV Community](source-devto) | `rosetta-studio.inlet-source-devto` | `inlet/source-devto` | DEV Community (Forem) own articles with stats, followers and reading list (a config file) |
| [Inlet source: Device42](source-device42) | `rosetta-studio.inlet-source-device42` | `inlet/source-device42` | Device42 devices, IP addresses, buildings, customers and software (a config file) |
| [Inlet source: Dialpad](source-dialpad) | `rosetta-studio.inlet-source-dialpad` | `inlet/source-dialpad` | Reads the calls, users, offices, departments, call centers, numbers and contacts of a Dialpad company (a config file) |
| [Inlet source: DigitalOcean](source-digitalocean) | `rosetta-studio.inlet-source-digitalocean` | `inlet/source-digitalocean` | Reads the droplets, volumes, managed databases, apps, domains, projects and actions of a DigitalOcean team (a config file) |
| [Inlet source: Directus](source-directus) | `rosetta-studio.inlet-source-directus` | `inlet/source-directus` | Directus collections, fields and items (a config file) |
| [Inlet source: Discord](source-discord) | `rosetta-studio.inlet-source-discord` | `inlet/source-discord` | Discord servers, channels, roles, members and scheduled events (a config file) |
| [Inlet source: Discourse](source-discourse) | `rosetta-studio.inlet-source-discourse` | `inlet/source-discourse` | Reads the topics, posts, categories, users, groups and tags of a Discourse forum (a config file) |
| [Inlet source: Dixa](source-dixa) | `rosetta-studio.inlet-source-dixa` | `inlet/source-dixa` | Dixa conversations, agents, end users, queues, teams and tags (a config file) |
| [Inlet source: DNSimple](source-dnsimple) | `rosetta-studio.inlet-source-dnsimple` | `inlet/source-dnsimple` | DNSimple domains, DNS zones with records, and certificates (a config file) |
| [Inlet source: DocuSeal](source-docuseal) | `rosetta-studio.inlet-source-docuseal` | `inlet/source-docuseal` | DocuSeal templates, submissions and submitters (a config file) |
| [Inlet source: Dolibarr](source-dolibarr) | `rosetta-studio.inlet-source-dolibarr` | `inlet/source-dolibarr` | Dolibarr third parties, contacts, products, invoices, sales orders and users (a config file, with hooks) |
| [Inlet source: Donorbox](source-donorbox) | `rosetta-studio.inlet-source-donorbox` | `inlet/source-donorbox` | Donorbox campaigns, donations, donors, plans, events and tickets (a config file) |
| [Inlet source: Doppler](source-doppler) | `rosetta-studio.inlet-source-doppler` | `inlet/source-doppler` | Doppler projects, environments, configs, members, groups and activity log (no secret values) (a config file) |
| [Inlet source: Drata](source-drata) | `rosetta-studio.inlet-source-drata` | `inlet/source-drata` | Drata users, personnel, workspaces and controls (a config file) |
| [Inlet source: Drift](source-drift) | `rosetta-studio.inlet-source-drift` | `inlet/source-drift` | Reads conversations, messages, contacts, accounts, users, teams, playbooks and booked meetings of a Drift organization (a config file, with hooks) |
| [Inlet source: Drip](source-drip) | `rosetta-studio.inlet-source-drip` | `inlet/source-drip` | Reads the subscribers, email series campaigns, single-email campaigns and workflows of a Drip account (a config file) |
| [Inlet source: Drone CI](source-drone) | `rosetta-studio.inlet-source-drone` | `inlet/source-drone` | Drone CI repositories, builds and cron jobs (a config file) |
| [Inlet source: Dropbox](source-dropbox) | `rosetta-studio.inlet-source-dropbox` | `inlet/source-dropbox` | Reads the account, space usage, file and folder listings, shared links, shared folders and file requests of a Dropbox account, and the team info, members, groups and activity log of a Dropbox team. Metadata only, never file contents (a config file, with hooks) |
| [Inlet source: Dropbox Sign](source-dropbox-sign) | `rosetta-studio.inlet-source-dropbox-sign` | `inlet/source-dropbox-sign` | Dropbox Sign (HelloSign) signature requests, signatures, templates and bulk send jobs (a config file) |
| [Inlet source: Drupal](source-drupal) | `rosetta-studio.inlet-source-drupal` | `inlet/source-drupal` | Drupal content (nodes) of chosen content types, taxonomy terms, users and files, through JSON:API (a config file) |
| [Inlet source: Dub](source-dub) | `rosetta-studio.inlet-source-dub` | `inlet/source-dub` | Dub short links, domains and tags (a config file) |
| [Inlet source: DuckDB](source-duckdb) | `rosetta-studio.inlet-source-duckdb` | `inlet/source-duckdb` | Reads the tables and views of a DuckDB file |
| [Inlet source: Dynatrace](source-dynatrace) | `rosetta-studio.inlet-source-dynatrace` | `inlet/source-dynatrace` | Dynatrace problems, events, audit logs, hosts, services and SLOs (a config file) |
| [Inlet source: e-conomic](source-e-conomic) | `rosetta-studio.inlet-source-e-conomic` | `inlet/source-e-conomic` | e-conomic customers, suppliers, products, booked invoices and accounts (a config file) |
| [Inlet source: E-goi](source-e-goi) | `rosetta-studio.inlet-source-e-goi` | `inlet/source-e-goi` | E-goi lists, contacts, campaigns (incremental) and tags (a config file) |
| [Inlet source: Easy!Appointments](source-easyappointments) | `rosetta-studio.inlet-source-easyappointments` | `inlet/source-easyappointments` | Easy!Appointments appointments, unavailabilities, customers, services, service categories and providers (a config file) |
| [Inlet source: easybill](source-easybill) | `rosetta-studio.inlet-source-easybill` | `inlet/source-easybill` | easybill customers, customer groups, documents, payments, positions, projects, tasks and time entries (a config file) |
| [Inlet source: EasyPost](source-easypost) | `rosetta-studio.inlet-source-easypost` | `inlet/source-easypost` | Reads the shipments, trackers, addresses, refunds and batches of an EasyPost account (a config file) |
| [Inlet source: Ecwid](source-ecwid) | `rosetta-studio.inlet-source-ecwid` | `inlet/source-ecwid` | Ecwid orders, products, customers, categories and discount coupons (a config file) |
| [Inlet source: Elastic Email](source-elastic-email) | `rosetta-studio.inlet-source-elastic-email` | `inlet/source-elastic-email` | Elastic Email contacts, lists, campaigns, templates and suppressions (a config file) |
| [Inlet source: Elasticsearch](source-elasticsearch) | `rosetta-studio.inlet-source-elasticsearch` | `inlet/source-elasticsearch` | Elasticsearch indices, nodes, cluster health, aliases, data streams and index templates (a config file) |
| [Inlet source: Electricity Maps](source-electricity-maps) | `rosetta-studio.inlet-source-electricity-maps` | `inlet/source-electricity-maps` | Electricity Maps zones, and the hourly carbon intensity and power breakdown of chosen zones (a config file, with hooks) |
| [Inlet source: Elorus](source-elorus) | `rosetta-studio.inlet-source-elorus` | `inlet/source-elorus` | Elorus contacts, invoices, estimates, expenses and products (a config file) |
| [Inlet source: EmailOctopus](source-emailoctopus) | `rosetta-studio.inlet-source-emailoctopus` | `inlet/source-emailoctopus` | EmailOctopus lists, contacts and campaigns (a config file) |
| [Inlet source: Emby](source-emby) | `rosetta-studio.inlet-source-emby` | `inlet/source-emby` | Emby users, libraries, media items, activity log, sessions and devices (a config file) |
| [Inlet source: EMQX](source-emqx) | `rosetta-studio.inlet-source-emqx` | `inlet/source-emqx` | EMQX nodes, connected clients, subscriptions, topics, rules and alarms (a config file) |
| [Inlet source: Enchant](source-enchant) | `rosetta-studio.inlet-source-enchant` | `inlet/source-enchant` | Enchant tickets, customers, users, inboxes and labels (a config file) |
| [Inlet source: Energy-Charts](source-energy-charts) | `rosetta-studio.inlet-source-energy-charts` | `inlet/source-energy-charts` | Energy-Charts (Fraunhofer ISE) public net generation by source, day-ahead prices and installed capacity (a config file, with hooks) |
| [Inlet source: env0](source-env0) | `rosetta-studio.inlet-source-env0` | `inlet/source-env0` | env0 organizations, projects, environments and templates (a config file) |
| [Inlet source: ERPNext](source-erpnext) | `rosetta-studio.inlet-source-erpnext` | `inlet/source-erpnext` | ERPNext customers, suppliers, items, sales orders and sales invoices (a config file) |
| [Inlet source: EspoCRM](source-espocrm) | `rosetta-studio.inlet-source-espocrm` | `inlet/source-espocrm` | EspoCRM accounts, contacts, leads, opportunities and cases (a config file) |
| [Inlet source: Etsy](source-etsy) | `rosetta-studio.inlet-source-etsy` | `inlet/source-etsy` | Reads the shop, shop sections, listings, receipts (orders), transactions, payment account ledger entries, reviews, shipping profiles, return policies and production partners of an Etsy shop (a config file, with hooks) |
| [Inlet source: European Parliament Open Data](source-europarl) | `rosetta-studio.inlet-source-europarl` | `inlet/source-europarl` | European Parliament current members, meetings and plenary documents of chosen years (a config file) |
| [Inlet source: Eventbrite](source-eventbrite) | `rosetta-studio.inlet-source-eventbrite` | `inlet/source-eventbrite` | Reads organizations, events, venues, ticket classes, attendees, orders and categories of an Eventbrite account (a config file, with hooks) |
| [Inlet source: Everhour](source-everhour) | `rosetta-studio.inlet-source-everhour` | `inlet/source-everhour` | Reads the time records, projects, tasks, clients and team members of an Everhour team (a config file) |
| [Inlet source: Expensify](source-expensify) | `rosetta-studio.inlet-source-expensify` | `inlet/source-expensify` | Reads the policies (workspaces), expense reports and expenses of an Expensify account (a config file, with hooks) |
| [Inlet source: Facebook Ads](source-facebook-ads) | `rosetta-studio.inlet-source-facebook-ads` | `inlet/source-facebook-ads` | Reads Meta ad accounts, campaigns, ad sets, ads, creatives and daily insights |
| [Inlet source: Factorial](source-factorial) | `rosetta-studio.inlet-source-factorial` | `inlet/source-factorial` | Reads the employees, teams, locations, time off and shifts of a Factorial HR company (a config file) |
| [Inlet source: Fakturownia](source-fakturownia) | `rosetta-studio.inlet-source-fakturownia` | `inlet/source-fakturownia` | Fakturownia invoices, clients, products and payments (a config file) |
| [Inlet source: Fastly](source-fastly) | `rosetta-studio.inlet-source-fastly` | `inlet/source-fastly` | Reads the services, daily traffic stats, TLS certificates, TLS domains and audit events of a Fastly account (a config file) |
| [Inlet source: Fathom Analytics](source-fathom) | `rosetta-studio.inlet-source-fathom` | `inlet/source-fathom` | Fathom Analytics sites, events and daily numbers, by page and referrer (a config file) |
| [Inlet source: FDIC BankFind](source-fdic-bankfind) | `rosetta-studio.inlet-source-fdic-bankfind` | `inlet/source-fdic-bankfind` | FDIC BankFind insured banks, bank failures and optionally branch offices, for the whole US or one state (a config file) |
| [Inlet source: Featurebase](source-featurebase) | `rosetta-studio.inlet-source-featurebase` | `inlet/source-featurebase` | Featurebase posts, changelogs and boards (a config file) |
| [Inlet source: Feefo](source-feefo) | `rosetta-studio.inlet-source-feefo` | `inlet/source-feefo` | Feefo public service and product reviews of a merchant (a config file) |
| [Inlet source: Figma](source-figma) | `rosetta-studio.inlet-source-figma` | `inlet/source-figma` | Figma projects, files, file versions, comments and team components (a config file) |
| [Inlet source: Fillout](source-fillout) | `rosetta-studio.inlet-source-fillout` | `inlet/source-fillout` | Fillout forms and submissions (a config file) |
| [Inlet source: Firefly III](source-firefly-iii) | `rosetta-studio.inlet-source-firefly-iii` | `inlet/source-firefly-iii` | Firefly III accounts, transactions, budgets, categories, tags and bills (a config file) |
| [Inlet source: FireHydrant](source-firehydrant) | `rosetta-studio.inlet-source-firehydrant` | `inlet/source-firehydrant` | FireHydrant incidents, services, environments, teams and severities (a config file) |
| [Inlet source: Flagsmith](source-flagsmith) | `rosetta-studio.inlet-source-flagsmith` | `inlet/source-flagsmith` | Flagsmith organisations, projects, environments, feature flags and segments (a config file) |
| [Inlet source: Flarum](source-flarum) | `rosetta-studio.inlet-source-flarum` | `inlet/source-flarum` | Flarum discussions, posts, users and tags (a config file) |
| [Inlet source: Fleet](source-fleet) | `rosetta-studio.inlet-source-fleet` | `inlet/source-fleet` | Fleet (fleetdm) hosts, teams, users, policies, queries and software (a config file) |
| [Inlet source: Flipt](source-flipt) | `rosetta-studio.inlet-source-flipt` | `inlet/source-flipt` | Flipt namespaces, feature flags and segments (a config file) |
| [Inlet source: Float](source-float) | `rosetta-studio.inlet-source-float` | `inlet/source-float` | Float people, projects, clients, scheduled tasks, departments, time off and accounts (a config file) |
| [Inlet source: Flodesk](source-flodesk) | `rosetta-studio.inlet-source-flodesk` | `inlet/source-flodesk` | Flodesk subscribers, segments and webhooks (a config file) |
| [Inlet source: Flowlu](source-flowlu) | `rosetta-studio.inlet-source-flowlu` | `inlet/source-flowlu` | Flowlu CRM accounts, opportunities, pipelines and pipeline stages (a config file) |
| [Inlet source: Flutterwave](source-flutterwave) | `rosetta-studio.inlet-source-flutterwave` | `inlet/source-flutterwave` | Flutterwave transactions, transfers and subaccounts (a config file) |
| [Inlet source: Fly.io](source-fly-io) | `rosetta-studio.inlet-source-fly-io` | `inlet/source-fly-io` | Fly.io apps, Machines and volumes (a config file) |
| [Inlet source: folk](source-folk) | `rosetta-studio.inlet-source-folk` | `inlet/source-folk` | folk people, companies and groups (a config file) |
| [Inlet source: Forem (DEV)](source-forem) | `rosetta-studio.inlet-source-forem` | `inlet/source-forem` | DEV (Forem) articles, comments, followers and reading list (a config file) |
| [Inlet source: Foreman](source-foreman) | `rosetta-studio.inlet-source-foreman` | `inlet/source-foreman` | Foreman hosts, host groups, subnets, domains, operating systems and users (a config file) |
| [Inlet source: Formbricks](source-formbricks) | `rosetta-studio.inlet-source-formbricks` | `inlet/source-formbricks` | Formbricks surveys, responses and actions (a config file) |
| [Inlet source: Formstack](source-formstack) | `rosetta-studio.inlet-source-formstack` | `inlet/source-formstack` | Formstack forms and submissions (a config file) |
| [Inlet source: Fourthwall](source-fourthwall) | `rosetta-studio.inlet-source-fourthwall` | `inlet/source-fourthwall` | Fourthwall shop orders, products and product variants (a config file) |
| [Inlet source: Frappe CRM](source-frappe-crm) | `rosetta-studio.inlet-source-frappe-crm` | `inlet/source-frappe-crm` | Frappe CRM leads, deals, organizations, contacts, tasks and notes (a config file) |
| [Inlet source: Frappe Helpdesk](source-frappe-helpdesk) | `rosetta-studio.inlet-source-frappe-helpdesk` | `inlet/source-frappe-helpdesk` | Frappe Helpdesk tickets, agents, teams, customers and articles (a config file) |
| [Inlet source: FreeAgent](source-freeagent) | `rosetta-studio.inlet-source-freeagent` | `inlet/source-freeagent` | FreeAgent contacts, invoices, bills, projects and bank accounts (a config file) |
| [Inlet source: FreeScout](source-freescout) | `rosetta-studio.inlet-source-freescout` | `inlet/source-freescout` | FreeScout conversations, customers, mailboxes, users and tags (a config file) |
| [Inlet source: FreshBooks](source-freshbooks) | `rosetta-studio.inlet-source-freshbooks` | `inlet/source-freshbooks` | Reads clients, invoices, payments, expenses, items, taxes, estimates, credit notes, other income, bills, projects, time entries, team members and services of a FreshBooks business (a config file, with hooks) |
| [Inlet source: Freshcaller](source-freshcaller) | `rosetta-studio.inlet-source-freshcaller` | `inlet/source-freshcaller` | Freshcaller calls, users and teams (a config file) |
| [Inlet source: Freshchat](source-freshchat) | `rosetta-studio.inlet-source-freshchat` | `inlet/source-freshchat` | Freshchat agents, groups, channels, users, conversations and messages (a config file) |
| [Inlet source: Freshdesk](source-freshdesk) | `rosetta-studio.inlet-source-freshdesk` | `inlet/source-freshdesk` | Reads tickets, contacts, companies, agents, groups and satisfaction ratings of a Freshdesk help desk (a config file) |
| [Inlet source: Freshsales](source-freshsales) | `rosetta-studio.inlet-source-freshsales` | `inlet/source-freshsales` | Reads contacts, accounts, deals, sales activities, tasks, appointments, users, deal pipelines and stages, and saved views of a Freshsales (Freshworks CRM) account (a config file) |
| [Inlet source: Freshservice](source-freshservice) | `rosetta-studio.inlet-source-freshservice` | `inlet/source-freshservice` | Reads the tickets, problems, changes, requesters, agents, groups, departments and assets of a Freshservice service desk (a config file) |
| [Inlet source: Freshteam](source-freshteam) | `rosetta-studio.inlet-source-freshteam` | `inlet/source-freshteam` | Freshteam employees, departments, branches, teams, job postings and time off (a config file) |
| [Inlet source: Frigate](source-frigate) | `rosetta-studio.inlet-source-frigate` | `inlet/source-frigate` | Frigate cameras, events, review items and exports (a config file, with hooks) |
| [Inlet source: Frill](source-frill) | `rosetta-studio.inlet-source-frill` | `inlet/source-frill` | Frill ideas, announcements, topics, statuses and followers (a config file) |
| [Inlet source: Front](source-front) | `rosetta-studio.inlet-source-front` | `inlet/source-front` | Reads conversations, messages, contacts, accounts, events, inboxes, teammates, teams and tags of a Front company (a config file) |
| [Inlet source: FullStory](source-fullstory) | `rosetta-studio.inlet-source-fullstory` | `inlet/source-fullstory` | Reads the segments, users and identified users' sessions (with links to replay them) of a FullStory org (a config file) |
| [Inlet source: FusionAuth](source-fusionauth) | `rosetta-studio.inlet-source-fusionauth` | `inlet/source-fusionauth` | FusionAuth tenants, applications, groups, users, audit log, login records and event log (a config file) |
| [Inlet source: Gandi](source-gandi) | `rosetta-studio.inlet-source-gandi` | `inlet/source-gandi` | Gandi domains, organizations, LiveDNS zones and DNS records (a config file) |
| [Inlet source: Gcore CDN](source-gcore) | `rosetta-studio.inlet-source-gcore` | `inlet/source-gcore` | Gcore CDN resources, origin groups and resource rules (a config file) |
| [Inlet source: GDELT DOC API](source-gdelt) | `rosetta-studio.inlet-source-gdelt` | `inlet/source-gdelt` | GDELT DOC API news articles matching a search, and the coverage volume and tone over time (incremental on the time) (a config file, with hooks) |
| [Inlet source: GetResponse](source-getresponse) | `rosetta-studio.inlet-source-getresponse` | `inlet/source-getresponse` | Reads the lists, contacts, newsletters, autoresponders and custom fields of a GetResponse account (a config file) |
| [Inlet source: Ghost](source-ghost) | `rosetta-studio.inlet-source-ghost` | `inlet/source-ghost` | Reads the published posts, pages, tags, authors and tiers of a Ghost site (a config file) |
| [Inlet source: Ghost Inspector](source-ghost-inspector) | `rosetta-studio.inlet-source-ghost-inspector` | `inlet/source-ghost-inspector` | Ghost Inspector folders, suites, tests, test results and suite results (a config file) |
| [Inlet source: GitBook](source-gitbook) | `rosetta-studio.inlet-source-gitbook` | `inlet/source-gitbook` | GitBook organizations, spaces, collections, members and change requests (a config file) |
| [Inlet source: Gitea](source-gitea) | `rosetta-studio.inlet-source-gitea` | `inlet/source-gitea` | Gitea and Forgejo repositories, organizations, issues, pull requests and releases (a config file) |
| [Inlet source: GitHub](source-github) | `rosetta-studio.inlet-source-github` | `inlet/source-github` | Reads repositories, issues, pull requests, issue comments, commits and releases of GitHub repositories (a config file) |
| [Inlet source: GitLab](source-gitlab) | `rosetta-studio.inlet-source-gitlab` | `inlet/source-gitlab` | Reads projects, groups, issues, merge requests, pipelines, commits, releases, milestones and project members from GitLab.com or a self-managed GitLab (a config file) |
| [Inlet source: Gladly](source-gladly) | `rosetta-studio.inlet-source-gladly` | `inlet/source-gladly` | Reads the agents, teams, inboxes, conversation topics and export jobs of a Gladly organization (a config file) |
| [Inlet source: GlitchTip](source-glitchtip) | `rosetta-studio.inlet-source-glitchtip` | `inlet/source-glitchtip` | GlitchTip projects, issues, teams, members, releases and uptime monitors (a config file) |
| [Inlet source: GLPI](source-glpi) | `rosetta-studio.inlet-source-glpi` | `inlet/source-glpi` | GLPI tickets, computers, software, users, groups and entities (a config file, with hooks) |
| [Inlet source: GoatCounter](source-goatcounter) | `rosetta-studio.inlet-source-goatcounter` | `inlet/source-goatcounter` | GoatCounter sites, pages, daily visit totals and browser, system and location totals (a config file) |
| [Inlet source: GoCardless](source-gocardless) | `rosetta-studio.inlet-source-gocardless` | `inlet/source-gocardless` | Reads the customers, mandates, payments, payouts and subscriptions of a GoCardless account (a config file) |
| [Inlet source: GoCD](source-gocd) | `rosetta-studio.inlet-source-gocd` | `inlet/source-gocd` | GoCD agents, pipelines, pipeline runs, environments and users (a config file) |
| [Inlet source: Gong](source-gong) | `rosetta-studio.inlet-source-gong` | `inlet/source-gong` | Reads users, workspaces, calls, call details (participants, topics, trackers, AI brief), call transcripts, scorecards, answered scorecards, keyword and AI trackers, and daily user activity from Gong (a config file, with hooks) |
| [Inlet source: Google Ads](source-google-ads) | `rosetta-studio.inlet-source-google-ads` | `inlet/source-google-ads` | Reads Google Ads accounts, campaigns, ads, keywords and daily performance, and GAQL queries |
| [Inlet source: Google Analytics 4](source-google-analytics) | `rosetta-studio.inlet-source-google-analytics` | `inlet/source-google-analytics` | Reads daily reports of Google Analytics 4 properties |
| [Inlet source: Google Forms](source-google-forms) | `rosetta-studio.inlet-source-google-forms` | `inlet/source-google-forms` | Reads the forms in Google Drive (or the ones you name), their items and questions, their responses and one row per answer (a config file, with hooks) |
| [Inlet source: Google Search Console](source-google-search-console) | `rosetta-studio.inlet-source-google-search-console` | `inlet/source-google-search-console` | Reads properties, sitemaps and daily search performance by date, query, page, country and device of Google Search Console properties (a config file, with hooks) |
| [Inlet source: Google Sheets](source-google-sheets) | `rosetta-studio.inlet-source-google-sheets` | `inlet/source-google-sheets` | Reads the tabs of a Google spreadsheet, one table per tab |
| [Inlet source: Gorgias](source-gorgias) | `rosetta-studio.inlet-source-gorgias` | `inlet/source-gorgias` | Reads tickets, messages, customers, satisfaction surveys, events, users, teams, tags, views and integrations of a Gorgias help desk (a config file, with hooks) |
| [Inlet source: Gotify](source-gotify) | `rosetta-studio.inlet-source-gotify` | `inlet/source-gotify` | Gotify messages, applications, clients and plugins (a config file) |
| [Inlet source: GovInfo](source-govinfo) | `rosetta-studio.inlet-source-govinfo` | `inlet/source-govinfo` | GovInfo collections, packages of chosen collections changed since the last sync and packages by issue date (a config file) |
| [Inlet source: Grafana](source-grafana) | `rosetta-studio.inlet-source-grafana` | `inlet/source-grafana` | Reads the organization, dashboards, folders, library panels and annotations of a Grafana Cloud stack or self-hosted Grafana and, with an Admin service account, its users, teams, data sources, service accounts, alert rules, contact points and mute timings (a config file) |
| [Inlet source: Grafana OnCall](source-grafana-oncall) | `rosetta-studio.inlet-source-grafana-oncall` | `inlet/source-grafana-oncall` | Grafana OnCall alert groups, integrations, escalation chains, schedules, users and teams (a config file) |
| [Inlet source: Graylog](source-graylog) | `rosetta-studio.inlet-source-graylog` | `inlet/source-graylog` | Graylog streams, index sets, inputs, users, views, event definitions and events (a config file) |
| [Inlet source: Greenhouse](source-greenhouse) | `rosetta-studio.inlet-source-greenhouse` | `inlet/source-greenhouse` | Reads candidates, applications, jobs, job posts, offers, interviews, scorecards, users, departments and offices of a Greenhouse Recruiting account (a config file) |
| [Inlet source: Grist](source-grist) | `rosetta-studio.inlet-source-grist` | `inlet/source-grist` | Grist sites, workspaces, documents, tables and records (a config file) |
| [Inlet source: Grocy](source-grocy) | `rosetta-studio.inlet-source-grocy` | `inlet/source-grocy` | Grocy products, stock, stock journal, shopping list and chores (a config file) |
| [Inlet source: Groove](source-groove) | `rosetta-studio.inlet-source-groove` | `inlet/source-groove` | Groove tickets, ticket messages, customers, agents, groups and mailboxes (a config file) |
| [Inlet source: GrowthBook](source-growthbook) | `rosetta-studio.inlet-source-growthbook` | `inlet/source-growthbook` | GrowthBook feature flags, experiments, metrics, projects and environments (a config file) |
| [Inlet source: Gumroad](source-gumroad) | `rosetta-studio.inlet-source-gumroad` | `inlet/source-gumroad` | Reads the products, sales and membership subscribers of a Gumroad account (a config file) |
| [Inlet source: Gusto](source-gusto) | `rosetta-studio.inlet-source-gusto` | `inlet/source-gusto` | Reads the company, locations, departments, employees, jobs, contractors, pay schedules, payrolls with each employee's pay, contractor payments, time off policies, earning types, company benefits and admins of a Gusto company (a config file, with hooks) |
| [Inlet source: HaloPSA](source-halopsa) | `rosetta-studio.inlet-source-halopsa` | `inlet/source-halopsa` | HaloPSA tickets, clients, users, agents and assets (a config file) |
| [Inlet source: HappyFox](source-happyfox) | `rosetta-studio.inlet-source-happyfox` | `inlet/source-happyfox` | HappyFox tickets, contacts, staff, categories and statuses (a config file) |
| [Inlet source: Harbor](source-harbor) | `rosetta-studio.inlet-source-harbor` | `inlet/source-harbor` | Harbor projects, repositories, artifacts and audit log (a config file) |
| [Inlet source: Harvest](source-harvest) | `rosetta-studio.inlet-source-harvest` | `inlet/source-harvest` | Reads time entries, expenses, invoices, estimates, projects, task assignments, clients, contacts, tasks and users of a Harvest account (a config file) |
| [Inlet source: Harvest Forecast](source-harvest-forecast) | `rosetta-studio.inlet-source-harvest-forecast` | `inlet/source-harvest-forecast` | Harvest Forecast projects, people, clients, milestones, placeholders and assignments (a config file) |
| [Inlet source: HCP Terraform](source-hcp-terraform) | `rosetta-studio.inlet-source-hcp-terraform` | `inlet/source-hcp-terraform` | HCP Terraform workspaces, runs, projects, teams, members and agent pools (a config file) |
| [Inlet source: Headscale](source-headscale) | `rosetta-studio.inlet-source-headscale` | `inlet/source-headscale` | Headscale nodes, users, API keys and pre-auth keys (a config file) |
| [Inlet source: Healthchecks.io](source-healthchecks) | `rosetta-studio.inlet-source-healthchecks` | `inlet/source-healthchecks` | Healthchecks.io checks, status flips and notification channels (a config file) |
| [Inlet source: Help Scout](source-help-scout) | `rosetta-studio.inlet-source-help-scout` | `inlet/source-help-scout` | Reads conversations, threads, customers, inboxes, folders, users, teams, tags and workflows of a Help Scout account (a config file) |
| [Inlet source: HelpCrunch](source-helpcrunch) | `rosetta-studio.inlet-source-helpcrunch` | `inlet/source-helpcrunch` | HelpCrunch customers, chats, chat messages, departments and agents (a config file) |
| [Inlet source: Helpjuice](source-helpjuice) | `rosetta-studio.inlet-source-helpjuice` | `inlet/source-helpjuice` | Helpjuice knowledge base articles, categories and users (a config file) |
| [Inlet source: Heroku](source-heroku) | `rosetta-studio.inlet-source-heroku` | `inlet/source-heroku` | Reads the apps, releases, dynos, add-ons, pipelines and teams of a Heroku account (a config file) |
| [Inlet source: Hetzner Cloud](source-hetzner-cloud) | `rosetta-studio.inlet-source-hetzner-cloud` | `inlet/source-hetzner-cloud` | Hetzner Cloud servers, volumes, networks, load balancers, firewalls, primary IPs, certificates and snapshots (a config file) |
| [Inlet source: HiBob](source-hibob) | `rosetta-studio.inlet-source-hibob` | `inlet/source-hibob` | Reads the employees, people fields, time off changes, who's out and tasks of a HiBob (Bob) company (a config file) |
| [Inlet source: Hiver](source-hiver) | `rosetta-studio.inlet-source-hiver` | `inlet/source-hiver` | Hiver shared inboxes, inbox users, tags and conversations (a config file) |
| [Inlet source: Holded](source-holded) | `rosetta-studio.inlet-source-holded` | `inlet/source-holded` | Holded contacts, products, invoices, estimates, purchases, leads and projects (a config file) |
| [Inlet source: Home Assistant](source-home-assistant) | `rosetta-studio.inlet-source-home-assistant` | `inlet/source-home-assistant` | Home Assistant entity states, logbook, services, event types and configuration (a config file) |
| [Inlet source: Homebase](source-homebase) | `rosetta-studio.inlet-source-homebase` | `inlet/source-homebase` | Homebase locations, employees, shifts and timecards (a config file) |
| [Inlet source: Honeybadger](source-honeybadger) | `rosetta-studio.inlet-source-honeybadger` | `inlet/source-honeybadger` | Honeybadger projects, faults, deploys, uptime checks and teams (a config file) |
| [Inlet source: Honeycomb](source-honeycomb) | `rosetta-studio.inlet-source-honeycomb` | `inlet/source-honeycomb` | Honeycomb datasets, columns, boards, triggers and markers (a config file) |
| [Inlet source: Hospitable](source-hospitable) | `rosetta-studio.inlet-source-hospitable` | `inlet/source-hospitable` | Hospitable properties, reservations and reviews (a config file) |
| [Inlet source: Hotjar](source-hotjar) | `rosetta-studio.inlet-source-hotjar` | `inlet/source-hotjar` | Reads the surveys of a Hotjar site and their responses, with each answer (a config file) |
| [Inlet source: HTX (Huobi)](source-htx) | `rosetta-studio.inlet-source-htx` | `inlet/source-htx` | HTX (Huobi) trading pairs, currencies and 24-hour tickers, and candles of chosen pairs (incremental on the open time) (a config file, with hooks) |
| [Inlet source: HubSpot](source-hubspot) | `rosetta-studio.inlet-source-hubspot` | `inlet/source-hubspot` | Reads CRM records, engagements, custom objects, owners and pipelines of a HubSpot account |
| [Inlet source: Hubstaff](source-hubstaff) | `rosetta-studio.inlet-source-hubstaff` | `inlet/source-hubstaff` | Reads organizations, members, projects, tasks, clients, teams, activities (10-minute time slots) and daily activities of a Hubstaff account (a config file, with hooks) |
| [Inlet source: Hugging Face Hub](source-huggingface) | `rosetta-studio.inlet-source-huggingface` | `inlet/source-huggingface` | Hugging Face Hub models, datasets and Spaces of chosen users and organizations (a config file) |
| [Inlet source: Humaans](source-humaans) | `rosetta-studio.inlet-source-humaans` | `inlet/source-humaans` | Humaans people, job roles, time away, locations and companies (a config file) |
| [Inlet source: Humanitix](source-humanitix) | `rosetta-studio.inlet-source-humanitix` | `inlet/source-humanitix` | Humanitix events, orders, tickets and tags (a config file) |
| [Inlet source: Hunter](source-hunter) | `rosetta-studio.inlet-source-hunter` | `inlet/source-hunter` | Hunter leads, lead lists, campaigns and campaign recipients (a config file) |
| [Inlet source: Huntress](source-huntress) | `rosetta-studio.inlet-source-huntress` | `inlet/source-huntress` | Huntress organizations, agents, incident reports, summary reports and billing reports (a config file) |
| [Inlet source: Icinga 2](source-icinga2) | `rosetta-studio.inlet-source-icinga2` | `inlet/source-icinga2` | Icinga 2 hosts, services, downtimes and comments (a config file) |
| [Inlet source: ilert](source-ilert) | `rosetta-studio.inlet-source-ilert` | `inlet/source-ilert` | ilert alerts, alert sources, escalation policies, schedules, users, teams, services and status incidents (a config file) |
| [Inlet source: ImageKit](source-imagekit) | `rosetta-studio.inlet-source-imagekit` | `inlet/source-imagekit` | ImageKit media library files and folders, custom metadata fields, origins and URL endpoints (a config file) |
| [Inlet source: imgix](source-imgix) | `rosetta-studio.inlet-source-imgix` | `inlet/source-imgix` | imgix sources and Asset Manager assets (a config file) |
| [Inlet source: Immich](source-immich) | `rosetta-studio.inlet-source-immich` | `inlet/source-immich` | Immich assets (photos and videos), albums, people, tags and users (a config file) |
| [Inlet source: incident.io](source-incident-io) | `rosetta-studio.inlet-source-incident-io` | `inlet/source-incident-io` | incident.io incidents, follow-ups, severities, statuses and users (a config file) |
| [Inlet source: Indodax](source-indodax) | `rosetta-studio.inlet-source-indodax` | `inlet/source-indodax` | Indodax pairs, tickers, price steps and recent trades of chosen pairs (incremental on the trade id) (a config file, with hooks) |
| [Inlet source: inFlow Inventory](source-inflow-inventory) | `rosetta-studio.inlet-source-inflow-inventory` | `inlet/source-inflow-inventory` | inFlow Inventory products, customers, vendors, locations and orders (a config file) |
| [Inlet source: InfluxDB](source-influxdb) | `rosetta-studio.inlet-source-influxdb` | `inlet/source-influxdb` | InfluxDB organizations, buckets, tasks, task runs, dashboards and labels (a config file) |
| [Inlet source: Infobip](source-infobip) | `rosetta-studio.inlet-source-infobip` | `inlet/source-infobip` | Infobip balance, numbers, and SMS and email logs (incremental) (a config file) |
| [Inlet source: Insightly](source-insightly) | `rosetta-studio.inlet-source-insightly` | `inlet/source-insightly` | Reads the contacts, organisations, opportunities, leads, projects, tasks and users of an Insightly CRM (a config file) |
| [Inlet source: Instantly](source-instantly) | `rosetta-studio.inlet-source-instantly` | `inlet/source-instantly` | Reads the campaigns, leads, sending accounts and emails of an Instantly workspace (a config file) |
| [Inlet source: Instatus](source-instatus) | `rosetta-studio.inlet-source-instatus` | `inlet/source-instatus` | Instatus status pages, components, incidents and maintenances (a config file) |
| [Inlet source: Intercom](source-intercom) | `rosetta-studio.inlet-source-intercom` | `inlet/source-intercom` | Reads contacts, companies, conversations, admins, teams and tags of an Intercom workspace (a config file, with hooks) |
| [Inlet source: Intruder](source-intruder) | `rosetta-studio.inlet-source-intruder` | `inlet/source-intruder` | Intruder targets, scans, issues and issue occurrences (a config file) |
| [Inlet source: InvenTree](source-inventree) | `rosetta-studio.inlet-source-inventree` | `inlet/source-inventree` | InvenTree parts, categories, stock, locations, companies and orders (a config file) |
| [Inlet source: Invoice Ninja](source-invoice-ninja) | `rosetta-studio.inlet-source-invoice-ninja` | `inlet/source-invoice-ninja` | Reads the clients, invoices, quotes, payments, products and expenses of an Invoice Ninja company, hosted or on your own server (a config file) |
| [Inlet source: Invoiced](source-invoiced) | `rosetta-studio.inlet-source-invoiced` | `inlet/source-invoiced` | Invoiced customers, invoices, credit notes, payments and subscriptions (a config file) |
| [Inlet source: Iterable](source-iterable) | `rosetta-studio.inlet-source-iterable` | `inlet/source-iterable` | Reads campaigns, lists, templates, channels, message types, journeys, email, push and SMS events, purchases, custom events and users of an Iterable project (a config file, with hooks) |
| [Inlet source: JazzHR](source-jazzhr) | `rosetta-studio.inlet-source-jazzhr` | `inlet/source-jazzhr` | Reads the jobs, applicants, hires, users and activities of a JazzHR account (a config file) |
| [Inlet source: Jellyfin](source-jellyfin) | `rosetta-studio.inlet-source-jellyfin` | `inlet/source-jellyfin` | Jellyfin library items, libraries, users, devices, sessions and activity log (a config file) |
| [Inlet source: Jenkins](source-jenkins) | `rosetta-studio.inlet-source-jenkins` | `inlet/source-jenkins` | Jenkins jobs, recent builds, agents, views and build queue (a config file) |
| [Inlet source: JFrog Artifactory](source-artifactory) | `rosetta-studio.inlet-source-artifactory` | `inlet/source-artifactory` | JFrog Artifactory repositories, storage use, builds, build runs, users and groups (a config file) |
| [Inlet source: Jira](source-jira) | `rosetta-studio.inlet-source-jira` | `inlet/source-jira` | Reads issues, comments, worklogs, projects, users and sprints of a Jira Cloud site |
| [Inlet source: Jitbit Helpdesk](source-jitbit) | `rosetta-studio.inlet-source-jitbit` | `inlet/source-jitbit` | Jitbit Helpdesk tickets, categories, users and companies (a config file) |
| [Inlet source: Joomla](source-joomla) | `rosetta-studio.inlet-source-joomla` | `inlet/source-joomla` | Joomla articles, categories, tags, contacts and users, through the Web Services API (a config file) |
| [Inlet source: Joplin](source-joplin) | `rosetta-studio.inlet-source-joplin` | `inlet/source-joplin` | Joplin notes, notebooks, tags, note tags and attachments (a config file) |
| [Inlet source: Jotform](source-jotform) | `rosetta-studio.inlet-source-jotform` | `inlet/source-jotform` | Reads the account, forms, form questions, submissions and reports of your Jotform account (standard, EU or HIPAA) (a config file, with hooks) |
| [Inlet source: Judge.me](source-judge-me) | `rosetta-studio.inlet-source-judge-me` | `inlet/source-judge-me` | Reads the reviews, products and shop details of a Judge.me shop (a config file) |
| [Inlet source: JumpCloud](source-jumpcloud) | `rosetta-studio.inlet-source-jumpcloud` | `inlet/source-jumpcloud` | JumpCloud users, devices, user groups, device groups and SSO applications (a config file) |
| [Inlet source: Junip](source-junip) | `rosetta-studio.inlet-source-junip` | `inlet/source-junip` | Junip products, product reviews and store reviews (a config file) |
| [Inlet source: JustCall](source-justcall) | `rosetta-studio.inlet-source-justcall` | `inlet/source-justcall` | JustCall calls, users and phone numbers (a config file) |
| [Inlet source: Kajabi](source-kajabi) | `rosetta-studio.inlet-source-kajabi` | `inlet/source-kajabi` | Reads the sites, products, offers, customers, purchases and contacts of a Kajabi account (a config file) |
| [Inlet source: KanbanFlow](source-kanbanflow) | `rosetta-studio.inlet-source-kanbanflow` | `inlet/source-kanbanflow` | KanbanFlow board columns, swimlanes, users and tasks (a config file) |
| [Inlet source: Kanboard](source-kanboard) | `rosetta-studio.inlet-source-kanboard` | `inlet/source-kanboard` | Kanboard projects, open and closed tasks, columns, categories and users (a config file) |
| [Inlet source: Kandji](source-kandji) | `rosetta-studio.inlet-source-kandji` | `inlet/source-kandji` | Kandji devices, blueprints, users and audit log (a config file) |
| [Inlet source: Karakeep](source-karakeep) | `rosetta-studio.inlet-source-karakeep` | `inlet/source-karakeep` | Karakeep (formerly Hoarder) bookmarks, lists, tags and highlights (a config file) |
| [Inlet source: Katana MRP](source-katana) | `rosetta-studio.inlet-source-katana` | `inlet/source-katana` | Katana MRP products, materials, variants, customers, suppliers, locations, sales, manufacturing and purchase orders (a config file) |
| [Inlet source: Kayako](source-kayako) | `rosetta-studio.inlet-source-kayako` | `inlet/source-kayako` | Reads the cases, users, organizations, teams and brands of a Kayako help desk (a config file) |
| [Inlet source: Keap](source-keap) | `rosetta-studio.inlet-source-keap` | `inlet/source-keap` | Reads the contacts, companies, opportunities, orders, products and tags of a Keap account (a config file) |
| [Inlet source: Keila](source-keila) | `rosetta-studio.inlet-source-keila` | `inlet/source-keila` | Keila newsletter contacts, campaigns, segments, forms and senders (a config file) |
| [Inlet source: Kestra](source-kestra) | `rosetta-studio.inlet-source-kestra` | `inlet/source-kestra` | Kestra flows, executions, triggers and namespaces (a config file) |
| [Inlet source: Keycloak](source-keycloak) | `rosetta-studio.inlet-source-keycloak` | `inlet/source-keycloak` | Keycloak users, groups, clients and realm roles (a config file) |
| [Inlet source: Keygen](source-keygen) | `rosetta-studio.inlet-source-keygen` | `inlet/source-keygen` | Keygen products, policies, licenses, machines and users (a config file) |
| [Inlet source: Kibana](source-kibana) | `rosetta-studio.inlet-source-kibana` | `inlet/source-kibana` | Kibana spaces, dashboards, visualizations, data views, alerting rules and connectors (a config file) |
| [Inlet source: Kill Bill](source-kill-bill) | `rosetta-studio.inlet-source-kill-bill` | `inlet/source-kill-bill` | Kill Bill accounts, bundles, subscriptions, invoices, payments, payment transactions and payment methods (a config file) |
| [Inlet source: Kimai](source-kimai) | `rosetta-studio.inlet-source-kimai` | `inlet/source-kimai` | Kimai timesheets, customers, projects, activities and users (a config file) |
| [Inlet source: Kinsta](source-kinsta) | `rosetta-studio.inlet-source-kinsta` | `inlet/source-kinsta` | Kinsta WordPress sites, site environments, applications, databases and company users (a config file) |
| [Inlet source: Kit](source-kit) | `rosetta-studio.inlet-source-kit` | `inlet/source-kit` | Reads the subscribers, tags, forms, sequences and broadcasts of a Kit (formerly ConvertKit) account (a config file) |
| [Inlet source: Klaviyo](source-klaviyo) | `rosetta-studio.inlet-source-klaviyo` | `inlet/source-klaviyo` | Reads profiles, events, lists, segments, campaigns, flows and metrics of a Klaviyo account (a config file) |
| [Inlet source: KnowBe4](source-knowbe4) | `rosetta-studio.inlet-source-knowbe4` | `inlet/source-knowbe4` | KnowBe4 users, groups, phishing campaigns and tests, training campaigns, enrollments and store purchases (a config file) |
| [Inlet source: KoboToolbox](source-kobotoolbox) | `rosetta-studio.inlet-source-kobotoolbox` | `inlet/source-kobotoolbox` | KoboToolbox forms and form submissions (a config file) |
| [Inlet source: Kolide (1Password Device Trust)](source-kolide) | `rosetta-studio.inlet-source-kolide` | `inlet/source-kolide` | Kolide (1Password Device Trust) devices, people, issues, checks and audit log (a config file) |
| [Inlet source: Komga](source-komga) | `rosetta-studio.inlet-source-komga` | `inlet/source-komga` | Komga libraries, series, books, collections and read lists (a config file) |
| [Inlet source: Kommo](source-kommo) | `rosetta-studio.inlet-source-kommo` | `inlet/source-kommo` | Kommo leads, contacts, companies, tasks, pipelines and users (a config file) |
| [Inlet source: Kong Gateway](source-kong) | `rosetta-studio.inlet-source-kong` | `inlet/source-kong` | Kong Gateway services, routes, consumers, plugins, upstreams, targets and certificates (a config file) |
| [Inlet source: Kontent.ai](source-kontent-ai) | `rosetta-studio.inlet-source-kontent-ai` | `inlet/source-kontent-ai` | Kontent.ai content items, content types, taxonomies and languages (a config file) |
| [Inlet source: Koyeb](source-koyeb) | `rosetta-studio.inlet-source-koyeb` | `inlet/source-koyeb` | Koyeb apps, services, deployments, instances, domains and secrets (a config file) |
| [Inlet source: Kustomer](source-kustomer) | `rosetta-studio.inlet-source-kustomer` | `inlet/source-kustomer` | Reads customers, conversations, messages, notes, companies, users, teams, queues and custom object types of a Kustomer organization (a config file) |
| [Inlet source: Kutt](source-kutt) | `rosetta-studio.inlet-source-kutt` | `inlet/source-kutt` | Kutt short links, link visit stats and domains (a config file) |
| [Inlet source: Lago](source-lago) | `rosetta-studio.inlet-source-lago` | `inlet/source-lago` | Reads the customers, subscriptions, invoices, credit notes, plans, billable metrics and coupons of a Lago organization (a config file) |
| [Inlet source: Langfuse](source-langfuse) | `rosetta-studio.inlet-source-langfuse` | `inlet/source-langfuse` | Langfuse traces, observations, sessions, scores, prompts and datasets (a config file) |
| [Inlet source: Lattice](source-lattice) | `rosetta-studio.inlet-source-lattice` | `inlet/source-lattice` | Reads the people, departments, goals, review cycles, feedback and check-in updates of a Lattice company (a config file) |
| [Inlet source: LaunchDarkly](source-launchdarkly) | `rosetta-studio.inlet-source-launchdarkly` | `inlet/source-launchdarkly` | Reads projects, environments, feature flags, each flag's state in each environment, segments, metrics, account members, teams, custom roles, webhooks and the audit log of a LaunchDarkly account (a config file) |
| [Inlet source: LeadDyno](source-leaddyno) | `rosetta-studio.inlet-source-leaddyno` | `inlet/source-leaddyno` | LeadDyno affiliates, leads and purchases (a config file) |
| [Inlet source: LearnUpon](source-learnupon) | `rosetta-studio.inlet-source-learnupon` | `inlet/source-learnupon` | LearnUpon users, courses, enrollments and groups (a config file) |
| [Inlet source: LearnWorlds](source-learnworlds) | `rosetta-studio.inlet-source-learnworlds` | `inlet/source-learnworlds` | Reads the users, courses, bundles and payments of a LearnWorlds school (a config file) |
| [Inlet source: lemlist](source-lemlist) | `rosetta-studio.inlet-source-lemlist` | `inlet/source-lemlist` | Reads the campaigns, activities (emails sent, opened, clicked, replied, bounced, LinkedIn steps ...) and unsubscribes of a lemlist team (a config file) |
| [Inlet source: Lemmy](source-lemmy) | `rosetta-studio.inlet-source-lemmy` | `inlet/source-lemmy` | Lemmy communities, posts and comments (a config file) |
| [Inlet source: Lemon Squeezy](source-lemon-squeezy) | `rosetta-studio.inlet-source-lemon-squeezy` | `inlet/source-lemon-squeezy` | Reads the stores, products, variants, customers, orders, order items, subscriptions, subscription invoices, discounts and license keys of a Lemon Squeezy account (a config file) |
| [Inlet source: Lever](source-lever) | `rosetta-studio.inlet-source-lever` | `inlet/source-lever` | Reads opportunities, postings, requisitions, users, stages, archive reasons, sources, tags, and each opportunity's offers, interviews and feedback from a Lever account (a config file) |
| [Inlet source: Lexoffice](source-lexoffice) | `rosetta-studio.inlet-source-lexoffice` | `inlet/source-lexoffice` | Lexoffice contacts, vouchers and articles (a config file) |
| [Inlet source: LibreNMS](source-librenms) | `rosetta-studio.inlet-source-librenms` | `inlet/source-librenms` | LibreNMS devices, ports, alerts, alert rules, event log, device groups and locations (a config file) |
| [Inlet source: Lidarr](source-lidarr) | `rosetta-studio.inlet-source-lidarr` | `inlet/source-lidarr` | Lidarr artists, albums, download history, queue, quality profiles and tags (a config file) |
| [Inlet source: Lightspeed Retail (X-Series)](source-lightspeed) | `rosetta-studio.inlet-source-lightspeed` | `inlet/source-lightspeed` | Reads the sales, products, customers, inventory, outlets and users of a Lightspeed Retail (X-Series) store (a config file) |
| [Inlet source: Linear](source-linear) | `rosetta-studio.inlet-source-linear` | `inlet/source-linear` | Reads teams, users, workflow states, labels, projects, cycles, issues and comments of a Linear workspace (a config file, with hooks) |
| [Inlet source: LinkAce](source-linkace) | `rosetta-studio.inlet-source-linkace` | `inlet/source-linkace` | LinkAce links, lists, tags and link notes (a config file) |
| [Inlet source: linkding](source-linkding) | `rosetta-studio.inlet-source-linkding` | `inlet/source-linkding` | linkding bookmarks, archived bookmarks and tags (a config file) |
| [Inlet source: LinkedIn Ads](source-linkedin-ads) | `rosetta-studio.inlet-source-linkedin-ads` | `inlet/source-linkedin-ads` | Reads ad accounts, campaign groups, campaigns, creatives and daily campaign and creative analytics of LinkedIn ad accounts (a config file, with hooks) |
| [Inlet source: Linode](source-linode) | `rosetta-studio.inlet-source-linode` | `inlet/source-linode` | Linode (Akamai Cloud) instances, volumes, domains, NodeBalancers, Kubernetes clusters, invoices and events (a config file) |
| [Inlet source: listmonk](source-listmonk) | `rosetta-studio.inlet-source-listmonk` | `inlet/source-listmonk` | listmonk subscribers, lists, campaigns and templates (a config file) |
| [Inlet source: Little Green Light](source-little-green-light) | `rosetta-studio.inlet-source-little-green-light` | `inlet/source-little-green-light` | Little Green Light constituents, gifts, funds, campaigns, appeals and events (a config file) |
| [Inlet source: LiveAgent](source-liveagent) | `rosetta-studio.inlet-source-liveagent` | `inlet/source-liveagent` | LiveAgent agents, departments, tickets, contacts and tags (a config file) |
| [Inlet source: LiveChat](source-livechat) | `rosetta-studio.inlet-source-livechat` | `inlet/source-livechat` | LiveChat agents, groups, customers and archived chats (a config file, with hooks) |
| [Inlet source: Livestorm](source-livestorm) | `rosetta-studio.inlet-source-livestorm` | `inlet/source-livestorm` | Livestorm events, sessions and team members (a config file) |
| [Inlet source: Lob](source-lob) | `rosetta-studio.inlet-source-lob` | `inlet/source-lob` | Lob addresses, postcards, letters, checks, self mailers and templates (a config file) |
| [Inlet source: Lokalise](source-lokalise) | `rosetta-studio.inlet-source-lokalise` | `inlet/source-lokalise` | Lokalise projects, keys, contributors, tasks and languages (a config file) |
| [Inlet source: Loop Returns](source-loop-returns) | `rosetta-studio.inlet-source-loop-returns` | `inlet/source-loop-returns` | Reads the returns of a Loop Returns shop, with their items and exchanges (a config file) |
| [Inlet source: LoyaltyLion](source-loyaltylion) | `rosetta-studio.inlet-source-loyaltylion` | `inlet/source-loyaltylion` | LoyaltyLion customers, point activities and point transactions (a config file) |
| [Inlet source: Loyverse](source-loyverse) | `rosetta-studio.inlet-source-loyverse` | `inlet/source-loyverse` | Loyverse POS receipts, items, customers, categories, stores, employees and inventory levels (a config file) |
| [Inlet source: Luma](source-luma) | `rosetta-studio.inlet-source-luma` | `inlet/source-luma` | Luma events, guests, people and person tags (a config file) |
| [Inlet source: Lunch Money](source-lunch-money) | `rosetta-studio.inlet-source-lunch-money` | `inlet/source-lunch-money` | Lunch Money transactions (incremental by date), categories, tags, assets and linked accounts (a config file) |
| [Inlet source: Luno](source-luno) | `rosetta-studio.inlet-source-luno` | `inlet/source-luno` | Luno markets, tickers, recent trades of chosen pairs (incremental), and with a key balances and daily candles (a config file) |
| [Inlet source: Magento (Adobe Commerce)](source-magento) | `rosetta-studio.inlet-source-magento` | `inlet/source-magento` | Reads orders, invoices, credit memos, shipments, customers, products, categories, customer groups, websites, store views, CMS pages and blocks, inventory sources, cart price rules and coupons of a Magento Open Source or Adobe Commerce store (a config file, with hooks) |
| [Inlet source: Mailchimp](source-mailchimp) | `rosetta-studio.inlet-source-mailchimp` | `inlet/source-mailchimp` | Reads audiences, audience members, campaigns, campaign reports and automations of a Mailchimp account (a config file) |
| [Inlet source: Mailcoach](source-mailcoach) | `rosetta-studio.inlet-source-mailcoach` | `inlet/source-mailcoach` | Mailcoach email lists, subscribers, tags, campaigns and templates (a config file) |
| [Inlet source: mailcow](source-mailcow) | `rosetta-studio.inlet-source-mailcow` | `inlet/source-mailcow` | mailcow domains, mailboxes, aliases, resources, domain admins and relay hosts (a config file) |
| [Inlet source: MailerLite](source-mailerlite) | `rosetta-studio.inlet-source-mailerlite` | `inlet/source-mailerlite` | Reads the subscribers, groups, segments, campaigns and automations of a MailerLite account (a config file) |
| [Inlet source: MailerSend](source-mailersend) | `rosetta-studio.inlet-source-mailersend` | `inlet/source-mailersend` | MailerSend domains, messages, templates and recipients (a config file) |
| [Inlet source: Mailgun](source-mailgun) | `rosetta-studio.inlet-source-mailgun` | `inlet/source-mailgun` | Reads the domains, events, bounces, unsubscribes, complaints and mailing lists of a Mailgun account (US or EU region) (a config file) |
| [Inlet source: Mailjet](source-mailjet) | `rosetta-studio.inlet-source-mailjet` | `inlet/source-mailjet` | Reads the messages, campaigns, contacts, contact lists and senders of a Mailjet account (a config file) |
| [Inlet source: Mailtrap](source-mailtrap) | `rosetta-studio.inlet-source-mailtrap` | `inlet/source-mailtrap` | Mailtrap accounts, projects, sandbox inboxes and messages, and sending domains (a config file) |
| [Inlet source: Mailu](source-mailu) | `rosetta-studio.inlet-source-mailu` | `inlet/source-mailu` | Mailu mail server domains, users, aliases, alternative domains and relays (a config file) |
| [Inlet source: Manatal](source-manatal) | `rosetta-studio.inlet-source-manatal` | `inlet/source-manatal` | Reads the candidates, jobs, matches, client organizations and contacts of a Manatal account (a config file) |
| [Inlet source: MantisBT](source-mantisbt) | `rosetta-studio.inlet-source-mantisbt` | `inlet/source-mantisbt` | MantisBT projects, issues and issue notes (a config file) |
| [Inlet source: Marketo](source-marketo) | `rosetta-studio.inlet-source-marketo` | `inlet/source-marketo` | Reads leads, activities, activity types, programs, smart campaigns, static lists and their members, emails and email templates from Adobe Marketo Engage (a config file, with hooks) |
| [Inlet source: Mastodon](source-mastodon) | `rosetta-studio.inlet-source-mastodon` | `inlet/source-mastodon` | Mastodon account, posts, followers, following, favourites, bookmarks, notifications and lists (a config file) |
| [Inlet source: Matomo](source-matomo) | `rosetta-studio.inlet-source-matomo` | `inlet/source-matomo` | Matomo websites, goals, visit log and daily visits, page URLs and referrers (a config file, with hooks) |
| [Inlet source: Matrix Synapse](source-synapse) | `rosetta-studio.inlet-source-synapse` | `inlet/source-synapse` | Matrix Synapse users, rooms, event reports and federation destinations (a config file) |
| [Inlet source: Mattermost](source-mattermost) | `rosetta-studio.inlet-source-mattermost` | `inlet/source-mattermost` | Mattermost users, teams and public channels (a config file) |
| [Inlet source: Mautic](source-mautic) | `rosetta-studio.inlet-source-mautic` | `inlet/source-mautic` | Mautic contacts, segments, campaigns and emails (a config file, with hooks) |
| [Inlet source: Maxio Advanced Billing](source-maxio) | `rosetta-studio.inlet-source-maxio` | `inlet/source-maxio` | Maxio Advanced Billing (formerly Chargify) customers, subscriptions, products, invoices and events (a config file) |
| [Inlet source: Mayan EDMS](source-mayan-edms) | `rosetta-studio.inlet-source-mayan-edms` | `inlet/source-mayan-edms` | Mayan EDMS documents, document types, cabinets, tags, metadata types and users (a config file) |
| [Inlet source: Mealie](source-mealie) | `rosetta-studio.inlet-source-mealie` | `inlet/source-mealie` | Mealie recipes, recipe timeline, categories, tags, tools, foods and units (a config file) |
| [Inlet source: MediaWiki](source-mediawiki) | `rosetta-studio.inlet-source-mediawiki` | `inlet/source-mediawiki` | MediaWiki recent changes, log events, pages, categories and users (a config file) |
| [Inlet source: Medusa](source-medusa) | `rosetta-studio.inlet-source-medusa` | `inlet/source-medusa` | Medusa products, orders, customers, regions and product categories (a config file) |
| [Inlet source: Meilisearch](source-meilisearch) | `rosetta-studio.inlet-source-meilisearch` | `inlet/source-meilisearch` | Meilisearch indexes, index stats, tasks and API keys (not the documents) (a config file) |
| [Inlet source: MeisterTask](source-meistertask) | `rosetta-studio.inlet-source-meistertask` | `inlet/source-meistertask` | MeisterTask projects, sections, labels, people and tasks (a config file) |
| [Inlet source: Memos](source-memos) | `rosetta-studio.inlet-source-memos` | `inlet/source-memos` | Memos notes (normal and archived) and users (a config file) |
| [Inlet source: Mercury](source-mercury) | `rosetta-studio.inlet-source-mercury` | `inlet/source-mercury` | Mercury accounts, transactions, cards and recipients (a config file) |
| [Inlet source: Metabase](source-metabase) | `rosetta-studio.inlet-source-metabase` | `inlet/source-metabase` | Metabase questions, dashboards, collections, databases, tables and users (a config file) |
| [Inlet source: Microsoft Advertising](source-microsoft-ads) | `rosetta-studio.inlet-source-microsoft-ads` | `inlet/source-microsoft-ads` | Reads accounts, campaigns, ad groups, ads, keywords and daily campaign, ad group, ad and keyword performance reports of Microsoft Advertising accounts (a config file, with hooks) |
| [Inlet source: Miniflux](source-miniflux) | `rosetta-studio.inlet-source-miniflux` | `inlet/source-miniflux` | Miniflux feeds, categories and entries (a config file) |
| [Inlet source: Miro](source-miro) | `rosetta-studio.inlet-source-miro` | `inlet/source-miro` | Reads boards, board members, board items, frames, tags and connectors of a Miro team, and, on the Enterprise plan, organization members, teams, team members and audit logs (a config file, with hooks) |
| [Inlet source: Missive](source-missive) | `rosetta-studio.inlet-source-missive` | `inlet/source-missive` | Missive conversations, contacts, contact books, organizations and canned responses (a config file) |
| [Inlet source: Mixpanel](source-mixpanel) | `rosetta-studio.inlet-source-mixpanel` | `inlet/source-mixpanel` | Reads events, user profiles, cohorts and annotations of a Mixpanel project (a config file, with hooks) |
| [Inlet source: MOCO](source-moco) | `rosetta-studio.inlet-source-moco` | `inlet/source-moco` | MOCO companies, contacts, projects, users, activities, invoices and deals (a config file) |
| [Inlet source: Mollie](source-mollie) | `rosetta-studio.inlet-source-mollie` | `inlet/source-mollie` | Reads the payments, refunds, chargebacks, customers and subscriptions of a Mollie account (a config file) |
| [Inlet source: monday.com](source-monday) | `rosetta-studio.inlet-source-monday` | `inlet/source-monday` | Reads workspaces, users, boards, columns, groups, items and updates of a monday.com account (a config file, with hooks) |
| [Inlet source: Moneybird](source-moneybird) | `rosetta-studio.inlet-source-moneybird` | `inlet/source-moneybird` | Moneybird contacts, sales invoices, estimates, purchase invoices, products, ledger accounts and tax rates (a config file) |
| [Inlet source: MongoDB](source-mongodb) | `rosetta-studio.inlet-source-mongodb` | `inlet/source-mongodb` | Reads MongoDB collections with its own driver |
| [Inlet source: Monica](source-monica) | `rosetta-studio.inlet-source-monica` | `inlet/source-monica` | Monica personal CRM contacts, activities, notes, reminders, tasks, calls and tags (a config file) |
| [Inlet source: Moosend](source-moosend) | `rosetta-studio.inlet-source-moosend` | `inlet/source-moosend` | Reads the mailing lists, subscribed members and campaigns of a Moosend account (a config file) |
| [Inlet source: Mouseflow](source-mouseflow) | `rosetta-studio.inlet-source-mouseflow` | `inlet/source-mouseflow` | Mouseflow websites, recordings, page stats and forms (a config file) |
| [Inlet source: Mux](source-mux) | `rosetta-studio.inlet-source-mux` | `inlet/source-mux` | Mux video assets, live streams and uploads (a config file) |
| [Inlet source: MySQL](source-mysql) | `rosetta-studio.inlet-source-mysql` | `inlet/source-mysql` | Reads a MySQL or MariaDB server with its own driver |
| [Inlet source: n8n](source-n8n) | `rosetta-studio.inlet-source-n8n` | `inlet/source-n8n` | n8n workflows, executions, tags and users (a config file) |
| [Inlet source: Nagios XI](source-nagios-xi) | `rosetta-studio.inlet-source-nagios-xi` | `inlet/source-nagios-xi` | Nagios XI host and service status, state history, comments and downtimes (a config file) |
| [Inlet source: Namely](source-namely) | `rosetta-studio.inlet-source-namely` | `inlet/source-namely` | Reads the employee profiles, groups, group types and job titles of a Namely company (a config file) |
| [Inlet source: Narodowy Bank Polski](source-nbp) | `rosetta-studio.inlet-source-nbp` | `inlet/source-nbp` | NBP average exchange rates (tables A and B), buy and sell rates (table C) and gold prices (incremental on the day) (a config file, with hooks) |
| [Inlet source: National Weather Service](source-national-weather-service) | `rosetta-studio.inlet-source-national-weather-service` | `inlet/source-national-weather-service` | National Weather Service alerts and station observations (incremental on the time) and the stations of a state (a config file) |
| [Inlet source: Nautobot](source-nautobot) | `rosetta-studio.inlet-source-nautobot` | `inlet/source-nautobot` | Nautobot locations, racks, devices, interfaces, prefixes, IP addresses, VLANs, tenants and virtual machines (a config file) |
| [Inlet source: Navidrome](source-navidrome) | `rosetta-studio.inlet-source-navidrome` | `inlet/source-navidrome` | Navidrome artists, albums, songs, playlists and genres (a config file, with hooks) |
| [Inlet source: NCBI E-utilities](source-ncbi-eutils) | `rosetta-studio.inlet-source-ncbi-eutils` | `inlet/source-ncbi-eutils` | NCBI E-utilities records of a PubMed (or other Entrez) search by entry date, with the database's description and search fields (a config file, with hooks) |
| [Inlet source: Neon](source-neon) | `rosetta-studio.inlet-source-neon` | `inlet/source-neon` | Neon projects, branches, compute endpoints, databases and operations (a config file) |
| [Inlet source: NetBird](source-netbird) | `rosetta-studio.inlet-source-netbird` | `inlet/source-netbird` | NetBird peers, groups, users, setup keys, routes, policies and audit events (a config file) |
| [Inlet source: NetBox](source-netbox) | `rosetta-studio.inlet-source-netbox` | `inlet/source-netbox` | NetBox sites, racks, devices, prefixes, IP addresses, VLANs, tenants and virtual machines (a config file) |
| [Inlet source: Netdata](source-netdata) | `rosetta-studio.inlet-source-netdata` | `inlet/source-netdata` | Netdata node details, charts, alerts and alert log (a config file, with hooks) |
| [Inlet source: NetHunt CRM](source-nethunt-crm) | `rosetta-studio.inlet-source-nethunt-crm` | `inlet/source-nethunt-crm` | NetHunt CRM folders, folder fields and records (a config file) |
| [Inlet source: Netlify](source-netlify) | `rosetta-studio.inlet-source-netlify` | `inlet/source-netlify` | Reads the signed-in user, teams, team members, sites, deploys, builds, forms, form submissions, notification hooks, environment variable names (never their values), DNS zones and DNS records of a Netlify account (a config file) |
| [Inlet source: NetSuite](source-netsuite) | `rosetta-studio.inlet-source-netsuite` | `inlet/source-netsuite` | Reads the customers, vendors, employees, items, accounts and transactions of a NetSuite account with SuiteQL (a config file, with hooks) |
| [Inlet source: New Relic](source-new-relic) | `rosetta-studio.inlet-source-new-relic` | `inlet/source-new-relic` | Reads accounts, entities, dashboards, synthetic monitors, alert policies, NRQL alert conditions, issues, incidents, authentication domains and users from New Relic (a config file, with hooks) |
| [Inlet source: Nextcloud](source-nextcloud) | `rosetta-studio.inlet-source-nextcloud` | `inlet/source-nextcloud` | Nextcloud users, groups, shares and user statuses (a config file) |
| [Inlet source: NextDNS](source-nextdns) | `rosetta-studio.inlet-source-nextdns` | `inlet/source-nextdns` | NextDNS profiles, query logs and query analytics (a config file) |
| [Inlet source: Nimble](source-nimble) | `rosetta-studio.inlet-source-nimble` | `inlet/source-nimble` | Nimble people and companies (a config file) |
| [Inlet source: NocoBase](source-nocobase) | `rosetta-studio.inlet-source-nocobase` | `inlet/source-nocobase` | NocoBase users, roles, collections and the records of chosen collections (a config file) |
| [Inlet source: NocoDB](source-nocodb) | `rosetta-studio.inlet-source-nocodb` | `inlet/source-nocodb` | NocoDB bases, tables and records (a config file) |
| [Inlet source: NodeBB](source-nodebb) | `rosetta-studio.inlet-source-nodebb` | `inlet/source-nodebb` | NodeBB categories, topics, posts, users, groups and tags (a config file) |
| [Inlet source: Nomad](source-nomad) | `rosetta-studio.inlet-source-nomad` | `inlet/source-nomad` | Nomad jobs, nodes, allocations, deployments and evaluations (a config file) |
| [Inlet source: Norges Bank](source-norges-bank) | `rosetta-studio.inlet-source-norges-bank` | `inlet/source-norges-bank` | Norges Bank dataflows, NOK exchange rates of chosen currencies and chosen interest rate series (a config file, with hooks) |
| [Inlet source: Northflank](source-northflank) | `rosetta-studio.inlet-source-northflank` | `inlet/source-northflank` | Northflank projects, services, jobs and addons (a config file) |
| [Inlet source: Notion](source-notion) | `rosetta-studio.inlet-source-notion` | `inlet/source-notion` | Reads users, pages and data sources (the tables inside databases) of a Notion workspace (a config file, with hooks) |
| [Inlet source: ntfy](source-ntfy) | `rosetta-studio.inlet-source-ntfy` | `inlet/source-ntfy` | ntfy messages of the topics you name (a config file, with hooks) |
| [Inlet source: NZBGet](source-nzbget) | `rosetta-studio.inlet-source-nzbget` | `inlet/source-nzbget` | NZBGet status, download queue, history and news server volumes (a config file) |
| [Inlet source: Octopus Deploy](source-octopus-deploy) | `rosetta-studio.inlet-source-octopus-deploy` | `inlet/source-octopus-deploy` | Octopus Deploy spaces, projects, environments, deployment targets, releases and deployments (a config file) |
| [Inlet source: Odoo](source-odoo) | `rosetta-studio.inlet-source-odoo` | `inlet/source-odoo` | Odoo contacts, products, sales orders, customer invoices and CRM leads (a config file) |
| [Inlet source: OECD Data Explorer](source-oecd) | `rosetta-studio.inlet-source-oecd` | `inlet/source-oecd` | OECD Data Explorer observations of chosen datasets, their code labels and the list of dataflows (a config file, with hooks) |
| [Inlet source: Oh Dear](source-oh-dear) | `rosetta-studio.inlet-source-oh-dear` | `inlet/source-oh-dear` | Oh Dear sites, checks, broken links and status pages (a config file) |
| [Inlet source: Okta](source-okta) | `rosetta-studio.inlet-source-okta` | `inlet/source-okta` | Reads users, groups, group members, group rules, applications, application group assignments, user types and the System Log of an Okta org (a config file) |
| [Inlet source: Omnisend](source-omnisend) | `rosetta-studio.inlet-source-omnisend` | `inlet/source-omnisend` | Reads the contacts, campaigns, products and orders of an Omnisend store (a config file) |
| [Inlet source: OneDev](source-onedev) | `rosetta-studio.inlet-source-onedev` | `inlet/source-onedev` | OneDev projects, issues, pull requests, builds and users (a config file) |
| [Inlet source: OnePageCRM](source-onepagecrm) | `rosetta-studio.inlet-source-onepagecrm` | `inlet/source-onepagecrm` | OnePageCRM contacts, companies, deals, next actions and users (a config file) |
| [Inlet source: OneSignal](source-onesignal) | `rosetta-studio.inlet-source-onesignal` | `inlet/source-onesignal` | Reads the notifications (with their delivery, click and failure counts), templates and segments of a OneSignal app (a config file) |
| [Inlet source: OpenObserve](source-openobserve) | `rosetta-studio.inlet-source-openobserve` | `inlet/source-openobserve` | OpenObserve organizations, streams, users, alerts and functions (a config file) |
| [Inlet source: OpenProject](source-openproject) | `rosetta-studio.inlet-source-openproject` | `inlet/source-openproject` | OpenProject work packages, projects, versions and time entries (a config file) |
| [Inlet source: OpenSearch](source-opensearch) | `rosetta-studio.inlet-source-opensearch` | `inlet/source-opensearch` | OpenSearch indices, nodes, cluster health, aliases, data streams and ISM policies (a config file) |
| [Inlet source: OpenStatus](source-openstatus) | `rosetta-studio.inlet-source-openstatus` | `inlet/source-openstatus` | OpenStatus monitors, incidents, status pages, status reports and notification channels (a config file) |
| [Inlet source: OPNsense](source-opnsense) | `rosetta-studio.inlet-source-opnsense` | `inlet/source-opnsense` | OPNsense firewall aliases and rules, DHCP leases, ARP table, gateways and DNS host overrides (a config file) |
| [Inlet source: Opsgenie](source-opsgenie) | `rosetta-studio.inlet-source-opsgenie` | `inlet/source-opsgenie` | Reads alerts, incidents, users, teams and their members, schedules and their rotations, escalations, services, integrations and heartbeats of an Opsgenie account (a config file) |
| [Inlet source: Oracle](source-oracle) | `rosetta-studio.inlet-source-oracle` | `inlet/source-oracle` | Reads an Oracle database with its own driver |
| [Inlet source: Orb](source-orb) | `rosetta-studio.inlet-source-orb` | `inlet/source-orb` | Orb customers, plans, subscriptions, invoices and credit notes (a config file) |
| [Inlet source: Outline](source-outline) | `rosetta-studio.inlet-source-outline` | `inlet/source-outline` | Outline collections, documents, users, groups and shares (a config file) |
| [Inlet source: Outreach](source-outreach) | `rosetta-studio.inlet-source-outreach` | `inlet/source-outreach` | Reads prospects, accounts, opportunities, sequences, sequence states, mailings, calls, tasks, users and stages of an Outreach org (a config file, with hooks) |
| [Inlet source: Outseta](source-outseta) | `rosetta-studio.inlet-source-outseta` | `inlet/source-outseta` | Outseta people, accounts, deals and plans (a config file) |
| [Inlet source: Overseerr](source-overseerr) | `rosetta-studio.inlet-source-overseerr` | `inlet/source-overseerr` | Overseerr (and Jellyseerr) media requests, users, media and issues (a config file) |
| [Inlet source: OwnerRez](source-ownerrez) | `rosetta-studio.inlet-source-ownerrez` | `inlet/source-ownerrez` | OwnerRez properties, bookings and guests (a config file) |
| [Inlet source: Paddle](source-paddle) | `rosetta-studio.inlet-source-paddle` | `inlet/source-paddle` | Reads products, prices, discounts, discount groups, customers (with their addresses and businesses, if you choose), subscriptions, transactions, adjustments, events and notification destinations of a Paddle Billing account (a config file) |
| [Inlet source: PagerDuty](source-pagerduty) | `rosetta-studio.inlet-source-pagerduty` | `inlet/source-pagerduty` | Reads incidents, log entries, services, users, teams, escalation policies, schedules, on-calls and priorities of a PagerDuty account (a config file) |
| [Inlet source: PandaDoc](source-pandadoc) | `rosetta-studio.inlet-source-pandadoc` | `inlet/source-pandadoc` | PandaDoc documents, templates, forms, folders and workspace members (a config file) |
| [Inlet source: Paperform](source-paperform) | `rosetta-studio.inlet-source-paperform` | `inlet/source-paperform` | Paperform forms, submissions and spaces (a config file) |
| [Inlet source: Paperless-ngx](source-paperless-ngx) | `rosetta-studio.inlet-source-paperless-ngx` | `inlet/source-paperless-ngx` | Paperless-ngx documents, tags, correspondents, document types and storage paths (a config file) |
| [Inlet source: Papertrail](source-papertrail) | `rosetta-studio.inlet-source-papertrail` | `inlet/source-papertrail` | Papertrail systems, groups, saved searches, log destinations and archive list (a config file) |
| [Inlet source: PartnerStack](source-partnerstack) | `rosetta-studio.inlet-source-partnerstack` | `inlet/source-partnerstack` | PartnerStack partnerships, customers, transactions, rewards, deals and groups (a config file) |
| [Inlet source: Patreon](source-patreon) | `rosetta-studio.inlet-source-patreon` | `inlet/source-patreon` | Patreon campaigns, members, tiers and posts (a config file) |
| [Inlet source: Paylocity](source-paylocity) | `rosetta-studio.inlet-source-paylocity` | `inlet/source-paylocity` | Reads the employees, their job and pay details, their earnings and the company codes of a Paylocity company (a config file) |
| [Inlet source: Paymo](source-paymo) | `rosetta-studio.inlet-source-paymo` | `inlet/source-paymo` | Paymo clients, projects, tasks, time entries and users (a config file) |
| [Inlet source: PayMongo](source-paymongo) | `rosetta-studio.inlet-source-paymongo` | `inlet/source-paymongo` | PayMongo payments, refunds and webhooks (a config file) |
| [Inlet source: PayPal](source-paypal) | `rosetta-studio.inlet-source-paypal` | `inlet/source-paypal` | Reads transactions, balances, disputes, invoices, catalog products, billing plans and subscriptions of a PayPal business account (a config file) |
| [Inlet source: Paystack](source-paystack) | `rosetta-studio.inlet-source-paystack` | `inlet/source-paystack` | Reads the transactions, customers, refunds, settlements, subscriptions, plans, transfers and disputes of a Paystack business (a config file) |
| [Inlet source: PeerTube](source-peertube) | `rosetta-studio.inlet-source-peertube` | `inlet/source-peertube` | PeerTube account's public videos, channels, playlists and comments (a config file) |
| [Inlet source: Pendo](source-pendo) | `rosetta-studio.inlet-source-pendo` | `inlet/source-pendo` | Reads pages, features, guides, track types, visitors, accounts, daily visitor activity and guide events of a Pendo subscription (a config file) |
| [Inlet source: Pennylane](source-pennylane) | `rosetta-studio.inlet-source-pennylane` | `inlet/source-pennylane` | Pennylane customers, suppliers, products and customer and supplier invoices (a config file) |
| [Inlet source: PeopleForce](source-peopleforce) | `rosetta-studio.inlet-source-peopleforce` | `inlet/source-peopleforce` | PeopleForce employees, departments, positions, locations and leave requests (a config file) |
| [Inlet source: Personio](source-personio) | `rosetta-studio.inlet-source-personio` | `inlet/source-personio` | Reads the people, employments, attendance periods, absence periods and absence types of a Personio company (a config file) |
| [Inlet source: Phorge](source-phorge) | `rosetta-studio.inlet-source-phorge` | `inlet/source-phorge` | Phorge tasks, revisions, projects, users and repositories (a config file, with hooks) |
| [Inlet source: PhotoPrism](source-photoprism) | `rosetta-studio.inlet-source-photoprism` | `inlet/source-photoprism` | PhotoPrism photos, albums, folders, labels and people (a config file) |
| [Inlet source: Phrase Strings](source-phrase) | `rosetta-studio.inlet-source-phrase` | `inlet/source-phrase` | Phrase Strings projects, locales, keys, translations and jobs (a config file) |
| [Inlet source: Pingdom](source-pingdom) | `rosetta-studio.inlet-source-pingdom` | `inlet/source-pingdom` | Pingdom uptime checks, alerts, alerting contacts, maintenance windows and probes (a config file) |
| [Inlet source: Pinpoint](source-pinpoint) | `rosetta-studio.inlet-source-pinpoint` | `inlet/source-pinpoint` | Reads the jobs, applications, candidates, departments and locations of a Pinpoint recruiting account (a config file) |
| [Inlet source: Pinterest Ads](source-pinterest-ads) | `rosetta-studio.inlet-source-pinterest-ads` | `inlet/source-pinterest-ads` | Reads ad accounts, campaigns, ad groups, ads and daily ad account, campaign, ad group and ad analytics of Pinterest ad accounts (a config file, with hooks) |
| [Inlet source: Pipedrive](source-pipedrive) | `rosetta-studio.inlet-source-pipedrive` | `inlet/source-pipedrive` | Reads deals, persons, organizations, activities, products, pipelines, stages and users of a Pipedrive company (a config file) |
| [Inlet source: Pipeliner CRM](source-pipeliner) | `rosetta-studio.inlet-source-pipeliner` | `inlet/source-pipeliner` | Pipeliner CRM accounts, contacts, opportunities, leads, tasks, pipelines, steps and users (a config file) |
| [Inlet source: Pirsch](source-pirsch) | `rosetta-studio.inlet-source-pirsch` | `inlet/source-pirsch` | Pirsch Analytics domains, daily visitors, and top pages, referrers, countries, browsers and operating systems (a config file) |
| [Inlet source: Planday](source-planday) | `rosetta-studio.inlet-source-planday` | `inlet/source-planday` | Planday employees, departments, employee groups, positions, shifts and punch clock records (a config file) |
| [Inlet source: Plane](source-plane) | `rosetta-studio.inlet-source-plane` | `inlet/source-plane` | Plane projects, work items, states, labels and cycles (a config file) |
| [Inlet source: PlanetScale](source-planetscale) | `rosetta-studio.inlet-source-planetscale` | `inlet/source-planetscale` | PlanetScale organizations, databases, branches, deploy requests and backups (a config file) |
| [Inlet source: Planning Center](source-planning-center) | `rosetta-studio.inlet-source-planning-center` | `inlet/source-planning-center` | Planning Center people, households, lists, service types, plans and calendar events (a config file) |
| [Inlet source: Plausible](source-plausible) | `rosetta-studio.inlet-source-plausible` | `inlet/source-plausible` | Reads daily visitors, pageviews, bounce rate and visit length of a Plausible Analytics site, broken down by page, entry and exit page, source, referrer, UTM campaign, country, device, browser, operating system and goal, and the site's goals and custom properties (a config file) |
| [Inlet source: Pleo](source-pleo) | `rosetta-studio.inlet-source-pleo` | `inlet/source-pleo` | Reads the employees, tag groups, tags, export jobs and export items of a Pleo company (a config file) |
| [Inlet source: Plivo](source-plivo) | `rosetta-studio.inlet-source-plivo` | `inlet/source-plivo` | Plivo messages, calls, numbers and applications (a config file) |
| [Inlet source: Ploi](source-ploi) | `rosetta-studio.inlet-source-ploi` | `inlet/source-ploi` | Ploi servers, sites and databases (a config file) |
| [Inlet source: PocketBase](source-pocketbase) | `rosetta-studio.inlet-source-pocketbase` | `inlet/source-pocketbase` | PocketBase collections and records (a config file) |
| [Inlet source: Podium](source-podium) | `rosetta-studio.inlet-source-podium` | `inlet/source-podium` | Reads the locations, contacts, conversations, reviews and invoices of a Podium organization (a config file) |
| [Inlet source: Polar](source-polar) | `rosetta-studio.inlet-source-polar` | `inlet/source-polar` | Polar products, customers, orders and subscriptions (a config file) |
| [Inlet source: Poloniex](source-poloniex) | `rosetta-studio.inlet-source-poloniex` | `inlet/source-poloniex` | Poloniex spot markets, 24-hour tickers and daily candles of chosen markets (a config file, with hooks) |
| [Inlet source: Portainer](source-portainer) | `rosetta-studio.inlet-source-portainer` | `inlet/source-portainer` | Portainer environments, Docker containers, stacks, environment groups, users and teams (a config file) |
| [Inlet source: PostgreSQL](source-postgres) | `rosetta-studio.inlet-source-postgres` | `inlet/source-postgres` | Reads a PostgreSQL database with its own driver |
| [Inlet source: PostHog](source-posthog) | `rosetta-studio.inlet-source-posthog` | `inlet/source-posthog` | Reads persons, cohorts, feature flags, insights, dashboards, annotations, experiments, surveys, actions, event definitions and events of a PostHog project (a config file, with hooks) |
| [Inlet source: Postmark](source-postmark) | `rosetta-studio.inlet-source-postmark` | `inlet/source-postmark` | Reads the server, message streams, templates, outbound messages, bounces and suppressions of a Postmark server (a config file) |
| [Inlet source: PowerDNS](source-powerdns) | `rosetta-studio.inlet-source-powerdns` | `inlet/source-powerdns` | PowerDNS servers, zones, record sets, DNSSEC keys and statistics (a config file) |
| [Inlet source: PrestaShop](source-prestashop) | `rosetta-studio.inlet-source-prestashop` | `inlet/source-prestashop` | Reads orders, order lines, order status history, order statuses, customers, addresses, products, combinations, categories, carts, stock, manufacturers, carriers and currencies of a PrestaShop shop through its webservice (a config file, with hooks) |
| [Inlet source: pretalx](source-pretalx) | `rosetta-studio.inlet-source-pretalx` | `inlet/source-pretalx` | pretalx event submissions, speakers, reviews, rooms and tags (a config file) |
| [Inlet source: pretix](source-pretix) | `rosetta-studio.inlet-source-pretix` | `inlet/source-pretix` | pretix events, orders and order positions (a config file) |
| [Inlet source: Printful](source-printful) | `rosetta-studio.inlet-source-printful` | `inlet/source-printful` | Printful orders and synced products (a config file) |
| [Inlet source: Printify](source-printify) | `rosetta-studio.inlet-source-printify` | `inlet/source-printify` | Printify shops, products and orders (a config file) |
| [Inlet source: Prismic](source-prismic) | `rosetta-studio.inlet-source-prismic` | `inlet/source-prismic` | Reads the published documents, refs and releases, and languages of a Prismic repository (a config file) |
| [Inlet source: ProdPad](source-prodpad) | `rosetta-studio.inlet-source-prodpad` | `inlet/source-prodpad` | ProdPad ideas, contacts and companies (a config file) |
| [Inlet source: Productboard](source-productboard) | `rosetta-studio.inlet-source-productboard` | `inlet/source-productboard` | Reads products, components, features, subfeatures, initiatives, objectives, key results, releases, release groups, users, companies, notes, members, teams and team members of a Productboard workspace through its REST API v2 (a config file, with hooks) |
| [Inlet source: Productive](source-productive) | `rosetta-studio.inlet-source-productive` | `inlet/source-productive` | Productive projects, people, companies, deals, tasks and time entries (a config file) |
| [Inlet source: Prometheus](source-prometheus) | `rosetta-studio.inlet-source-prometheus` | `inlet/source-prometheus` | Prometheus scrape targets, alerts, rules and a PromQL query's result (a config file) |
| [Inlet source: ProPublica Nonprofit Explorer](source-propublica-nonprofits) | `rosetta-studio.inlet-source-propublica-nonprofits` | `inlet/source-propublica-nonprofits` | ProPublica Nonprofit Explorer organizations found by a search, and details and Form 990 filings of chosen organizations (a config file) |
| [Inlet source: Prowlarr](source-prowlarr) | `rosetta-studio.inlet-source-prowlarr` | `inlet/source-prowlarr` | Prowlarr indexers, search and grab history, connected apps, download clients and tags (a config file) |
| [Inlet source: Proxmox VE](source-proxmox-ve) | `rosetta-studio.inlet-source-proxmox-ve` | `inlet/source-proxmox-ve` | Proxmox VE nodes, virtual machines and containers, storage, recent tasks, pools and users (a config file) |
| [Inlet source: Pterodactyl](source-pterodactyl) | `rosetta-studio.inlet-source-pterodactyl` | `inlet/source-pterodactyl` | Pterodactyl users, servers, nodes, allocations, locations and nests (a config file) |
| [Inlet source: Pulumi Cloud](source-pulumi-cloud) | `rosetta-studio.inlet-source-pulumi-cloud` | `inlet/source-pulumi-cloud` | Pulumi Cloud stacks, stack updates, members and teams (a config file) |
| [Inlet source: Qonto](source-qonto) | `rosetta-studio.inlet-source-qonto` | `inlet/source-qonto` | Qonto bank accounts, transactions, team members and labels (a config file) |
| [Inlet source: Qovery](source-qovery) | `rosetta-studio.inlet-source-qovery` | `inlet/source-qovery` | Qovery organizations, projects, environments and applications (a config file) |
| [Inlet source: Quaderno](source-quaderno) | `rosetta-studio.inlet-source-quaderno` | `inlet/source-quaderno` | Quaderno contacts, invoices, credit notes and items (a config file) |
| [Inlet source: Qualtrics](source-qualtrics) | `rosetta-studio.inlet-source-qualtrics` | `inlet/source-qualtrics` | Reads surveys, survey questions, survey responses, distributions and, if you choose, users, groups, XM Directory directories, mailing lists and contacts of a Qualtrics account; responses incremental on their last modified date. (a config file, with hooks) |
| [Inlet source: Quay](source-quay) | `rosetta-studio.inlet-source-quay` | `inlet/source-quay` | Quay repositories, tags, members, teams, robot accounts and usage logs (a config file) |
| [Inlet source: QuickBooks Online](source-quickbooks) | `rosetta-studio.inlet-source-quickbooks` | `inlet/source-quickbooks` | Reads customers, vendors, items, accounts, invoices, payments, bills and purchases of a QuickBooks Online company (a config file, with hooks) |
| [Inlet source: RabbitMQ](source-rabbitmq) | `rosetta-studio.inlet-source-rabbitmq` | `inlet/source-rabbitmq` | RabbitMQ overview, nodes, virtual hosts, queues, exchanges, connections and users (a config file) |
| [Inlet source: Radarr](source-radarr) | `rosetta-studio.inlet-source-radarr` | `inlet/source-radarr` | Radarr movies, download history, queue, quality profiles and tags (a config file) |
| [Inlet source: Raindrop.io](source-raindrop) | `rosetta-studio.inlet-source-raindrop` | `inlet/source-raindrop` | Raindrop.io bookmarks, collections and tags (a config file) |
| [Inlet source: Raisely](source-raisely) | `rosetta-studio.inlet-source-raisely` | `inlet/source-raisely` | Raisely campaigns, donations, profiles and users (a config file) |
| [Inlet source: Ralph](source-ralph) | `rosetta-studio.inlet-source-ralph` | `inlet/source-ralph` | Ralph data center assets, back office assets, licences, data centers and users (a config file) |
| [Inlet source: Ramp](source-ramp) | `rosetta-studio.inlet-source-ramp` | `inlet/source-ramp` | Reads the business, users, departments, locations, cards, funds, spend programs, card transactions, reimbursements, bills, vendors, receipts, statements and transfers of a Ramp business (a config file) |
| [Inlet source: Rancher](source-rancher) | `rosetta-studio.inlet-source-rancher` | `inlet/source-rancher` | Rancher clusters, nodes, projects, users and global role bindings (a config file) |
| [Inlet source: Raygun](source-raygun) | `rosetta-studio.inlet-source-raygun` | `inlet/source-raygun` | Raygun applications, error groups, deployments, customers and pages (a config file) |
| [Inlet source: Razorpay](source-razorpay) | `rosetta-studio.inlet-source-razorpay` | `inlet/source-razorpay` | Reads the payments, orders, refunds, customers, settlements, invoices, plans and subscriptions of a Razorpay account (a config file) |
| [Inlet source: Re:amaze](source-reamaze) | `rosetta-studio.inlet-source-reamaze` | `inlet/source-reamaze` | Re:amaze conversations, messages, contacts, staff and channels (a config file) |
| [Inlet source: Readwise](source-readwise) | `rosetta-studio.inlet-source-readwise` | `inlet/source-readwise` | Readwise books, highlights and Reader documents (a config file) |
| [Inlet source: Rebilly](source-rebilly) | `rosetta-studio.inlet-source-rebilly` | `inlet/source-rebilly` | Rebilly customers, transactions, invoices, products and plans (a config file) |
| [Inlet source: Rebrandly](source-rebrandly) | `rosetta-studio.inlet-source-rebrandly` | `inlet/source-rebrandly` | Rebrandly branded links, domains, tags and workspaces (a config file) |
| [Inlet source: Recharge](source-recharge) | `rosetta-studio.inlet-source-recharge` | `inlet/source-recharge` | Reads customers, addresses, subscriptions, one-time products, charges, orders, discounts and plans of a Recharge store (a config file) |
| [Inlet source: Recruitee](source-recruitee) | `rosetta-studio.inlet-source-recruitee` | `inlet/source-recruitee` | Reads the job offers, candidates, their placements and the departments of a Recruitee company (a config file) |
| [Inlet source: Recurly](source-recurly) | `rosetta-studio.inlet-source-recurly` | `inlet/source-recurly` | Reads accounts, subscriptions, invoices, line items, transactions, plans, add-ons, coupons and credit payments of a Recurly site (a config file) |
| [Inlet source: Redash](source-redash) | `rosetta-studio.inlet-source-redash` | `inlet/source-redash` | Redash queries, dashboards, alerts, data sources, users and groups (a config file) |
| [Inlet source: Reddit Ads](source-reddit-ads) | `rosetta-studio.inlet-source-reddit-ads` | `inlet/source-reddit-ads` | Reads the campaigns, ad groups, ads and a daily campaign report of a Reddit Ads account (a config file) |
| [Inlet source: Redmine](source-redmine) | `rosetta-studio.inlet-source-redmine` | `inlet/source-redmine` | Redmine projects, issues, time entries, versions, trackers, issue statuses and users (a config file) |
| [Inlet source: Remote](source-remote) | `rosetta-studio.inlet-source-remote` | `inlet/source-remote` | Reads the employments, time off, expenses and incentives of a Remote (remote.com) company (a config file) |
| [Inlet source: Render](source-render) | `rosetta-studio.inlet-source-render` | `inlet/source-render` | Render services with deploys and custom domains, workspaces, Postgres and Key Value instances, and projects (a config file) |
| [Inlet source: Reply.io](source-reply-io) | `rosetta-studio.inlet-source-reply-io` | `inlet/source-reply-io` | Reply.io sequences, people, email accounts and templates (a config file) |
| [Inlet source: Request Tracker](source-request-tracker) | `rosetta-studio.inlet-source-request-tracker` | `inlet/source-request-tracker` | Request Tracker tickets, queues, users, groups and custom fields (a config file) |
| [Inlet source: RescueTime](source-rescuetime) | `rosetta-studio.inlet-source-rescuetime` | `inlet/source-rescuetime` | RescueTime daily summaries and time per activity and category (a config file) |
| [Inlet source: Resend](source-resend) | `rosetta-studio.inlet-source-resend` | `inlet/source-resend` | Resend emails, domains, audiences with contacts, and broadcasts (a config file) |
| [Inlet source: Rewardful](source-rewardful) | `rosetta-studio.inlet-source-rewardful` | `inlet/source-rewardful` | Rewardful affiliates, referrals and commissions (a config file) |
| [Inlet source: Riksdagen open data](source-riksdagen) | `rosetta-studio.inlet-source-riksdagen` | `inlet/source-riksdagen` | Riksdagen documents of chosen types (incremental on the day), members and speeches of a session (a config file, with hooks) |
| [Inlet source: Rippling](source-rippling) | `rosetta-studio.inlet-source-rippling` | `inlet/source-rippling` | Reads the employees, departments, teams, levels, work locations and leave requests of a Rippling company (a config file) |
| [Inlet source: Rocket.Chat](source-rocket-chat) | `rosetta-studio.inlet-source-rocket-chat` | `inlet/source-rocket-chat` | Rocket.Chat public channels, messages and users (a config file) |
| [Inlet source: Rocketlane](source-rocketlane) | `rosetta-studio.inlet-source-rocketlane` | `inlet/source-rocketlane` | Rocketlane projects, tasks, users and time entries (a config file) |
| [Inlet source: Rollbar](source-rollbar) | `rosetta-studio.inlet-source-rollbar` | `inlet/source-rollbar` | Reads items, occurrences, deploys and environments of a Rollbar project and, with an account access token, the account's projects, teams, users and team memberships (a config file) |
| [Inlet source: Rootly](source-rootly) | `rosetta-studio.inlet-source-rootly` | `inlet/source-rootly` | Rootly incidents, services, teams, severities and users (a config file) |
| [Inlet source: Rundeck](source-rundeck) | `rosetta-studio.inlet-source-rundeck` | `inlet/source-rundeck` | Rundeck projects, jobs and executions (a config file) |
| [Inlet source: Runn](source-runn) | `rosetta-studio.inlet-source-runn` | `inlet/source-runn` | Runn people, projects, assignments, clients and roles (a config file) |
| [Inlet source: SABnzbd](source-sabnzbd) | `rosetta-studio.inlet-source-sabnzbd` | `inlet/source-sabnzbd` | SABnzbd download history, queue, server statistics and warnings (a config file) |
| [Inlet source: Sage HR](source-sage-hr) | `rosetta-studio.inlet-source-sage-hr` | `inlet/source-sage-hr` | Reads the employees, past employees, teams, positions, leave policies and leave requests of a Sage HR company (a config file) |
| [Inlet source: Sage Intacct](source-sage-intacct) | `rosetta-studio.inlet-source-sage-intacct` | `inlet/source-sage-intacct` | Reads the customers, vendors, general ledger accounts, AR invoices, AP bills and journal entries of a Sage Intacct company (a config file, with hooks) |
| [Inlet source: Salesflare](source-salesflare) | `rosetta-studio.inlet-source-salesflare` | `inlet/source-salesflare` | Salesflare accounts, contacts, opportunities, tasks, users, pipelines and tags (a config file) |
| [Inlet source: Salesforce](source-salesforce) | `rosetta-studio.inlet-source-salesforce` | `inlet/source-salesforce` | Reads standard and custom objects of a Salesforce org |
| [Inlet source: Salesloft](source-salesloft) | `rosetta-studio.inlet-source-salesloft` | `inlet/source-salesloft` | Reads people, accounts, cadences, cadence memberships, calls, emails, notes, users, steps and person stages of a Salesloft team (a config file) |
| [Inlet source: Sanity](source-sanity) | `rosetta-studio.inlet-source-sanity` | `inlet/source-sanity` | Reads the documents and assets of a Sanity dataset, and the project's datasets (a config file) |
| [Inlet source: SavvyCal](source-savvycal) | `rosetta-studio.inlet-source-savvycal` | `inlet/source-savvycal` | SavvyCal events and scheduling links (a config file) |
| [Inlet source: Scaleway](source-scaleway) | `rosetta-studio.inlet-source-scaleway` | `inlet/source-scaleway` | Scaleway projects, Instance servers, Kubernetes clusters and database instances (a config file) |
| [Inlet source: Scalr](source-scalr) | `rosetta-studio.inlet-source-scalr` | `inlet/source-scalr` | Scalr environments, workspaces, runs and tags (a config file) |
| [Inlet source: Scoro](source-scoro) | `rosetta-studio.inlet-source-scoro` | `inlet/source-scoro` | Scoro projects, contacts, tasks, invoices, time entries and users (a config file) |
| [Inlet source: Scryfall](source-scryfall) | `rosetta-studio.inlet-source-scryfall` | `inlet/source-scryfall` | Scryfall cards matching a search (incremental on the release day), sets, card symbols and bulk data files (a config file, with hooks) |
| [Inlet source: SeatGeek](source-seatgeek) | `rosetta-studio.inlet-source-seatgeek` | `inlet/source-seatgeek` | SeatGeek upcoming events with ticket price stats, venues, chosen performers and event categories (a config file) |
| [Inlet source: Segment](source-segment) | `rosetta-studio.inlet-source-segment` | `inlet/source-segment` | Reads the sources, destinations, warehouses, tracking plans, users and (on Business plans) the audit trail of a Segment workspace (a config file) |
| [Inlet source: Semaphore CI](source-semaphore) | `rosetta-studio.inlet-source-semaphore` | `inlet/source-semaphore` | Semaphore CI projects, workflows, pipelines and notifications (a config file) |
| [Inlet source: Sendcloud](source-sendcloud) | `rosetta-studio.inlet-source-sendcloud` | `inlet/source-sendcloud` | Sendcloud parcels and shipping methods (a config file) |
| [Inlet source: Sender](source-sender) | `rosetta-studio.inlet-source-sender` | `inlet/source-sender` | Sender subscribers, groups and campaigns (a config file) |
| [Inlet source: SendGrid](source-sendgrid) | `rosetta-studio.inlet-source-sendgrid` | `inlet/source-sendgrid` | Reads contact lists, segments, single sends, templates, suppressions and daily email stats of a SendGrid account (a config file) |
| [Inlet source: SendOwl](source-sendowl) | `rosetta-studio.inlet-source-sendowl` | `inlet/source-sendowl` | SendOwl products, packages, subscriptions, discounts and orders (a config file) |
| [Inlet source: Sentry](source-sentry) | `rosetta-studio.inlet-source-sentry` | `inlet/source-sentry` | Reads issues, error events, projects, releases, teams, members and repositories of a Sentry organization (sentry.io or self-hosted) (a config file) |
| [Inlet source: Seq](source-seq) | `rosetta-studio.inlet-source-seq` | `inlet/source-seq` | Seq log events, signals, saved SQL queries, dashboards, alerts and users (a config file) |
| [Inlet source: ServerPilot](source-serverpilot) | `rosetta-studio.inlet-source-serverpilot` | `inlet/source-serverpilot` | ServerPilot servers, system users, apps and databases (a config file) |
| [Inlet source: ServiceNow](source-servicenow) | `rosetta-studio.inlet-source-servicenow` | `inlet/source-servicenow` | Reads the incidents, problems, change requests, requested items, users and groups of a ServiceNow instance through the Table API (a config file) |
| [Inlet source: Sesame HR](source-sesame-hr) | `rosetta-studio.inlet-source-sesame-hr` | `inlet/source-sesame-hr` | Sesame HR employees, departments, offices and work entries (a config file) |
| [Inlet source: sevDesk](source-sevdesk) | `rosetta-studio.inlet-source-sevdesk` | `inlet/source-sevdesk` | sevDesk contacts, invoices, orders, vouchers and parts (a config file) |
| [Inlet source: SFTP files](source-sftp) | `rosetta-studio.inlet-source-sftp` | `inlet/source-sftp` | Reads CSV and JSON files from a folder on an SFTP server |
| [Inlet source: Shift4Shop](source-shift4shop) | `rosetta-studio.inlet-source-shift4shop` | `inlet/source-shift4shop` | Shift4Shop (3dcart) orders, products, customers, categories and order statuses (a config file) |
| [Inlet source: ShipBob](source-shipbob) | `rosetta-studio.inlet-source-shipbob` | `inlet/source-shipbob` | Reads the orders, products, inventory, fulfillment centers and channels of a ShipBob account (a config file) |
| [Inlet source: ShipEngine](source-shipengine) | `rosetta-studio.inlet-source-shipengine` | `inlet/source-shipengine` | ShipEngine shipments, labels, carriers and warehouses (a config file) |
| [Inlet source: Shippo](source-shippo) | `rosetta-studio.inlet-source-shippo` | `inlet/source-shippo` | Reads the shipments, labels, orders, refunds and carrier accounts of a Shippo account (a config file) |
| [Inlet source: ShipStation](source-shipstation) | `rosetta-studio.inlet-source-shipstation` | `inlet/source-shipstation` | Reads the orders, shipments, stores, carriers and warehouses of a ShipStation account (a config file, with hooks) |
| [Inlet source: Shlink](source-shlink) | `rosetta-studio.inlet-source-shlink` | `inlet/source-shlink` | Shlink short URLs, visits, tags and domains (a config file) |
| [Inlet source: Shopify](source-shopify) | `rosetta-studio.inlet-source-shopify` | `inlet/source-shopify` | Reads orders, line items, products, variants, customers, collections and locations of a Shopify store |
| [Inlet source: Short.io](source-short-io) | `rosetta-studio.inlet-source-short-io` | `inlet/source-short-io` | Short.io domains and short links (a config file) |
| [Inlet source: Shortcut](source-shortcut) | `rosetta-studio.inlet-source-shortcut` | `inlet/source-shortcut` | Reads the stories, epics, iterations, workflows, labels and members of a Shortcut workspace (a config file) |
| [Inlet source: Simple Analytics](source-simple-analytics) | `rosetta-studio.inlet-source-simple-analytics` | `inlet/source-simple-analytics` | Simple Analytics daily pageviews and visitors, with pages, referrers and countries by day (a config file) |
| [Inlet source: Simplecast](source-simplecast) | `rosetta-studio.inlet-source-simplecast` | `inlet/source-simplecast` | Simplecast podcasts and episodes (a config file) |
| [Inlet source: Site24x7](source-site24x7) | `rosetta-studio.inlet-source-site24x7` | `inlet/source-site24x7` | Site24x7 monitors, monitor groups, current status, maintenance windows, notification and location profiles, users and user groups (a config file, with hooks) |
| [Inlet source: Slack](source-slack) | `rosetta-studio.inlet-source-slack` | `inlet/source-slack` | Reads users, channels, channel members and messages of a Slack workspace (a config file, with hooks) |
| [Inlet source: Smartlook](source-smartlook) | `rosetta-studio.inlet-source-smartlook` | `inlet/source-smartlook` | Smartlook events, funnels and sessions (a config file) |
| [Inlet source: SmartRecruiters](source-smartrecruiters) | `rosetta-studio.inlet-source-smartrecruiters` | `inlet/source-smartrecruiters` | Reads the jobs, candidates and users of a SmartRecruiters company (a config file) |
| [Inlet source: Smartsheet](source-smartsheet) | `rosetta-studio.inlet-source-smartsheet` | `inlet/source-smartsheet` | Reads the rows of your Smartsheet sheets (with each sheet's own columns), the sheets and their columns, workspaces, reports, dashboards, users and groups (a config file, with hooks) |
| [Inlet source: Smartwaiver](source-smartwaiver) | `rosetta-studio.inlet-source-smartwaiver` | `inlet/source-smartwaiver` | Smartwaiver signed waivers and waiver templates (a config file) |
| [Inlet source: Smile.io](source-smile-io) | `rosetta-studio.inlet-source-smile-io` | `inlet/source-smile-io` | Reads the customers, points transactions, rewards and points products of a Smile.io loyalty program (a config file) |
| [Inlet source: SMSAPI](source-smsapi) | `rosetta-studio.inlet-source-smsapi` | `inlet/source-smsapi` | SMSAPI profile, contacts, groups, blacklist, sender names and subusers (a config file) |
| [Inlet source: Snapchat Ads](source-snapchat-ads) | `rosetta-studio.inlet-source-snapchat-ads` | `inlet/source-snapchat-ads` | Reads organizations, ad accounts, campaigns, ad squads, ads, creatives and daily campaign and ad stats of Snapchat ad accounts (a config file, with hooks) |
| [Inlet source: Snipcart](source-snipcart) | `rosetta-studio.inlet-source-snipcart` | `inlet/source-snipcart` | Snipcart orders, customers and products (a config file) |
| [Inlet source: Snipe-IT](source-snipe-it) | `rosetta-studio.inlet-source-snipe-it` | `inlet/source-snipe-it` | Snipe-IT assets, licenses, users, locations and models (a config file) |
| [Inlet source: Snyk](source-snyk) | `rosetta-studio.inlet-source-snyk` | `inlet/source-snyk` | Reads organizations, groups, projects, targets, issues, organization memberships and container images of the Snyk organizations an API token can read (a config file) |
| [Inlet source: Solidtime](source-solidtime) | `rosetta-studio.inlet-source-solidtime` | `inlet/source-solidtime` | Solidtime organizations, members, clients, projects, tasks, tags and time entries (a config file) |
| [Inlet source: SonarCloud](source-sonarcloud) | `rosetta-studio.inlet-source-sonarcloud` | `inlet/source-sonarcloud` | SonarCloud projects, issues and quality gates (a config file) |
| [Inlet source: SonarQube](source-sonarqube) | `rosetta-studio.inlet-source-sonarqube` | `inlet/source-sonarqube` | SonarQube projects, issues, measures, quality gate status and users (a config file) |
| [Inlet source: Sonarr](source-sonarr) | `rosetta-studio.inlet-source-sonarr` | `inlet/source-sonarr` | Sonarr series, episodes, download history, queue, quality profiles and tags (a config file) |
| [Inlet source: Sonatype Nexus Repository](source-nexus-repository) | `rosetta-studio.inlet-source-nexus-repository` | `inlet/source-nexus-repository` | Sonatype Nexus Repository repositories, components, assets, blob stores, users and tasks (a config file) |
| [Inlet source: Sortly](source-sortly) | `rosetta-studio.inlet-source-sortly` | `inlet/source-sortly` | Sortly inventory items and folders, custom fields and units (a config file) |
| [Inlet source: SparkPost](source-sparkpost) | `rosetta-studio.inlet-source-sparkpost` | `inlet/source-sparkpost` | Reads the message events (injections, deliveries, opens, clicks, bounces ...), templates, sending domains, recipient lists and suppression list of a SparkPost account (a config file) |
| [Inlet source: SpinupWP](source-spinupwp) | `rosetta-studio.inlet-source-spinupwp` | `inlet/source-spinupwp` | SpinupWP servers, sites and events (a config file) |
| [Inlet source: Split](source-split) | `rosetta-studio.inlet-source-split` | `inlet/source-split` | Split workspaces, environments, feature flags, segments and traffic types (a config file) |
| [Inlet source: Splitwise](source-splitwise) | `rosetta-studio.inlet-source-splitwise` | `inlet/source-splitwise` | Splitwise groups, friends, expenses (incremental) and categories (a config file) |
| [Inlet source: Splunk On-Call](source-splunk-on-call) | `rosetta-studio.inlet-source-splunk-on-call` | `inlet/source-splunk-on-call` | Splunk On-Call (formerly VictorOps) users, teams, escalation policies, routing keys and incident history (a config file) |
| [Inlet source: Spree Commerce](source-spree) | `rosetta-studio.inlet-source-spree` | `inlet/source-spree` | Spree Commerce orders, products, variants, users and taxons, through the Platform API (a config file) |
| [Inlet source: SproutVideo](source-sproutvideo) | `rosetta-studio.inlet-source-sproutvideo` | `inlet/source-sproutvideo` | SproutVideo videos, playlists and tags (a config file) |
| [Inlet source: SQL Server](source-sqlserver) | `rosetta-studio.inlet-source-sqlserver` | `inlet/source-sqlserver` | Reads SQL Server, Azure SQL Database or Managed Instance with its own driver |
| [Inlet source: Square](source-square) | `rosetta-studio.inlet-source-square` | `inlet/source-square` | Reads locations, payments, refunds, orders, customers, catalog objects, team members, invoices and inventory counts of a Square seller account (a config file) |
| [Inlet source: Squarespace](source-squarespace) | `rosetta-studio.inlet-source-squarespace` | `inlet/source-squarespace` | Reads the orders, transactions, products, inventory and customer profiles of a Squarespace site (a config file) |
| [Inlet source: Stack Exchange](source-stack-exchange) | `rosetta-studio.inlet-source-stack-exchange` | `inlet/source-stack-exchange` | Stack Exchange questions, answers, comments, popular tags and site totals (a config file) |
| [Inlet source: Stalwart Mail Server](source-stalwart) | `rosetta-studio.inlet-source-stalwart` | `inlet/source-stalwart` | Stalwart Mail Server accounts, groups, mailing lists and domains (a config file) |
| [Inlet source: Stamped](source-stamped) | `rosetta-studio.inlet-source-stamped` | `inlet/source-stamped` | Stamped product reviews and questions (a config file) |
| [Inlet source: Statistics Denmark](source-statbank-dk) | `rosetta-studio.inlet-source-statbank-dk` | `inlet/source-statbank-dk` | Statistics Denmark subjects, tables (incremental on the update time) and every figure of chosen tables (a config file, with hooks) |
| [Inlet source: Statsig](source-statsig) | `rosetta-studio.inlet-source-statsig` | `inlet/source-statsig` | Statsig feature gates, experiments, dynamic configs, segments and layers (a config file) |
| [Inlet source: StatusCake](source-statuscake) | `rosetta-studio.inlet-source-statuscake` | `inlet/source-statuscake` | StatusCake uptime checks with history and alerts, SSL, page speed and heartbeat checks, and contact groups (a config file) |
| [Inlet source: Statuspage](source-statuspage) | `rosetta-studio.inlet-source-statuspage` | `inlet/source-statuspage` | Reads pages, components, component groups, incidents and their updates, subscribers, metrics, incident templates and, if you choose, page access users and groups of Atlassian Statuspage (a config file) |
| [Inlet source: Steam Web API](source-steam) | `rosetta-studio.inlet-source-steam` | `inlet/source-steam` | Steam store app list (incremental on the change time, needs a key), and news, player counts and achievement rates of chosen apps (a config file) |
| [Inlet source: Storyblok](source-storyblok) | `rosetta-studio.inlet-source-storyblok` | `inlet/source-storyblok` | Reads the stories, components, assets, datasources and tags of a Storyblok space (a config file) |
| [Inlet source: Strapi](source-strapi) | `rosetta-studio.inlet-source-strapi` | `inlet/source-strapi` | Strapi collection type entries (a config file) |
| [Inlet source: Strava](source-strava) | `rosetta-studio.inlet-source-strava` | `inlet/source-strava` | Strava athlete, activities (incremental), athlete totals and clubs (a config file) |
| [Inlet source: Streak](source-streak) | `rosetta-studio.inlet-source-streak` | `inlet/source-streak` | Streak pipelines, boxes, box tasks and teams (a config file) |
| [Inlet source: Stripe](source-stripe) | `rosetta-studio.inlet-source-stripe` | `inlet/source-stripe` | Reads customers, charges, payments, invoices, subscriptions and more from Stripe (a config file) |
| [Inlet source: Sumo Logic](source-sumo-logic) | `rosetta-studio.inlet-source-sumo-logic` | `inlet/source-sumo-logic` | Sumo Logic users, roles, collectors, partitions and dashboards (a config file) |
| [Inlet source: SumUp](source-sumup) | `rosetta-studio.inlet-source-sumup` | `inlet/source-sumup` | SumUp transactions, payouts, card readers and online checkouts (a config file) |
| [Inlet source: Supabase](source-supabase) | `rosetta-studio.inlet-source-supabase` | `inlet/source-supabase` | Supabase organizations, projects, Edge Functions and storage buckets (a config file) |
| [Inlet source: SupportBee](source-supportbee) | `rosetta-studio.inlet-source-supportbee` | `inlet/source-supportbee` | SupportBee tickets, users, teams and labels (a config file) |
| [Inlet source: SurveyMonkey](source-surveymonkey) | `rosetta-studio.inlet-source-surveymonkey` | `inlet/source-surveymonkey` | Reads surveys, questions, collectors, responses and contacts of a SurveyMonkey account (a config file) |
| [Inlet source: SurveySparrow](source-surveysparrow) | `rosetta-studio.inlet-source-surveysparrow` | `inlet/source-surveysparrow` | SurveySparrow surveys, responses and contacts (a config file) |
| [Inlet source: Survicate](source-survicate) | `rosetta-studio.inlet-source-survicate` | `inlet/source-survicate` | Survicate surveys, questions and responses (a config file) |
| [Inlet source: Sveriges Riksbank](source-riksbank) | `rosetta-studio.inlet-source-riksbank` | `inlet/source-riksbank` | Riksbank interest and exchange rate series, their daily observations and latest values (a config file) |
| [Inlet source: Swell](source-swell) | `rosetta-studio.inlet-source-swell` | `inlet/source-swell` | Swell products, categories, accounts, orders, subscriptions and payments (a config file) |
| [Inlet source: Syncro](source-syncro) | `rosetta-studio.inlet-source-syncro` | `inlet/source-syncro` | Syncro (SyncroMSP) customers, contacts, tickets, invoices and assets (a config file) |
| [Inlet source: Syncthing](source-syncthing) | `rosetta-studio.inlet-source-syncthing` | `inlet/source-syncthing` | Syncthing folders, devices, folder status, connections and statistics (a config file, with hooks) |
| [Inlet source: Tailscale](source-tailscale) | `rosetta-studio.inlet-source-tailscale` | `inlet/source-tailscale` | Tailscale devices, users, auth keys and webhooks (a config file) |
| [Inlet source: TalentLMS](source-talentlms) | `rosetta-studio.inlet-source-talentlms` | `inlet/source-talentlms` | TalentLMS users, courses, enrollments, groups, branches and categories (a config file) |
| [Inlet source: Tally](source-tally) | `rosetta-studio.inlet-source-tally` | `inlet/source-tally` | Reads the forms, form submissions and workspaces of a Tally account (a config file) |
| [Inlet source: Tallyfy](source-tallyfy) | `rosetta-studio.inlet-source-tallyfy` | `inlet/source-tallyfy` | Tallyfy templates, processes, process tasks and members (a config file) |
| [Inlet source: Tandoor Recipes](source-tandoor) | `rosetta-studio.inlet-source-tandoor` | `inlet/source-tandoor` | Tandoor Recipes recipes, keywords, foods, units and cook log (a config file) |
| [Inlet source: Tapfiliate](source-tapfiliate) | `rosetta-studio.inlet-source-tapfiliate` | `inlet/source-tapfiliate` | Tapfiliate programs, affiliates, affiliate groups, customers, conversions, commissions and payments (a config file) |
| [Inlet source: Taskade](source-taskade) | `rosetta-studio.inlet-source-taskade` | `inlet/source-taskade` | Taskade workspaces, folders, projects and tasks (a config file) |
| [Inlet source: Tautulli](source-tautulli) | `rosetta-studio.inlet-source-tautulli` | `inlet/source-tautulli` | Tautulli watch history, users, libraries and recently added items from Plex (a config file) |
| [Inlet source: Teachable](source-teachable) | `rosetta-studio.inlet-source-teachable` | `inlet/source-teachable` | Reads the courses, students, transactions and pricing plans of a Teachable school (a config file) |
| [Inlet source: TeamCity](source-teamcity) | `rosetta-studio.inlet-source-teamcity` | `inlet/source-teamcity` | TeamCity projects, build configurations, finished builds, agents and users (a config file, with hooks) |
| [Inlet source: Teamtailor](source-teamtailor) | `rosetta-studio.inlet-source-teamtailor` | `inlet/source-teamtailor` | Reads the candidates, job applications, jobs, stages, users, departments and locations of a Teamtailor company (a config file) |
| [Inlet source: Teamwork](source-teamwork) | `rosetta-studio.inlet-source-teamwork` | `inlet/source-teamwork` | Reads the projects, tasks, milestones, time entries, people and companies of a Teamwork site (a config file) |
| [Inlet source: Technitium DNS](source-technitium) | `rosetta-studio.inlet-source-technitium` | `inlet/source-technitium` | Technitium DNS zones, zone records, DHCP leases, apps and dashboard totals (a config file, with hooks) |
| [Inlet source: Telnyx](source-telnyx) | `rosetta-studio.inlet-source-telnyx` | `inlet/source-telnyx` | Telnyx phone numbers, messaging profiles, connections and number orders (a config file) |
| [Inlet source: Tempo](source-tempo) | `rosetta-studio.inlet-source-tempo` | `inlet/source-tempo` | Tempo worklogs, teams and accounts (a config file) |
| [Inlet source: Temporal](source-temporal) | `rosetta-studio.inlet-source-temporal` | `inlet/source-temporal` | Temporal namespaces, workflow executions and schedules (a config file) |
| [Inlet source: Textmagic](source-textmagic) | `rosetta-studio.inlet-source-textmagic` | `inlet/source-textmagic` | Textmagic sent messages, replies, sending sessions, contacts and lists (a config file) |
| [Inlet source: Thinkific](source-thinkific) | `rosetta-studio.inlet-source-thinkific` | `inlet/source-thinkific` | Reads the users, courses, enrollments, orders and products of a Thinkific school (a config file) |
| [Inlet source: Tick](source-tick) | `rosetta-studio.inlet-source-tick` | `inlet/source-tick` | Tick clients, projects, tasks, users and time entries (a config file) |
| [Inlet source: Ticket Tailor](source-ticket-tailor) | `rosetta-studio.inlet-source-ticket-tailor` | `inlet/source-ticket-tailor` | Ticket Tailor event series, events, orders and issued tickets (a config file) |
| [Inlet source: TickTick](source-ticktick) | `rosetta-studio.inlet-source-ticktick` | `inlet/source-ticktick` | TickTick lists, sections and open tasks (a config file) |
| [Inlet source: Tidio](source-tidio) | `rosetta-studio.inlet-source-tidio` | `inlet/source-tidio` | Tidio contacts, operators, departments and tickets (a config file) |
| [Inlet source: TidyCal](source-tidycal) | `rosetta-studio.inlet-source-tidycal` | `inlet/source-tidycal` | TidyCal bookings, booking types, contacts and teams (a config file) |
| [Inlet source: TikTok Ads](source-tiktok-ads) | `rosetta-studio.inlet-source-tiktok-ads` | `inlet/source-tiktok-ads` | Reads advertisers, campaigns, ad groups, ads and daily campaign and ad reports of TikTok advertiser accounts (a config file, with hooks) |
| [Inlet source: TimeCamp](source-timecamp) | `rosetta-studio.inlet-source-timecamp` | `inlet/source-timecamp` | TimeCamp time entries, tasks and users (a config file, with hooks) |
| [Inlet source: Tito](source-tito) | `rosetta-studio.inlet-source-tito` | `inlet/source-tito` | Tito registrations, tickets and releases (a config file) |
| [Inlet source: tl;dv](source-tldv) | `rosetta-studio.inlet-source-tldv` | `inlet/source-tldv` | tl;dv meetings and meeting transcripts (a config file) |
| [Inlet source: Toast](source-toast) | `rosetta-studio.inlet-source-toast` | `inlet/source-toast` | Reads the orders, employees, jobs, dining options and revenue centers of a Toast restaurant (a config file, with hooks) |
| [Inlet source: Todoist](source-todoist) | `rosetta-studio.inlet-source-todoist` | `inlet/source-todoist` | Reads projects, archived projects, collaborators, sections, active tasks, completed tasks, labels, project comments and, if you choose, task comments and the activity log of a Todoist account (a config file) |
| [Inlet source: Toggl Track](source-toggl) | `rosetta-studio.inlet-source-toggl` | `inlet/source-toggl` | Reads the user, organizations, workspaces, workspace users, groups, projects, clients, tags, tasks and time entries (whole workspaces, through the Reports API) of a Toggl Track account (a config file, with hooks) |
| [Inlet source: Tolgee](source-tolgee) | `rosetta-studio.inlet-source-tolgee` | `inlet/source-tolgee` | Tolgee projects, languages, keys, translations and tags (a config file) |
| [Inlet source: TOPdesk](source-topdesk) | `rosetta-studio.inlet-source-topdesk` | `inlet/source-topdesk` | TOPdesk incidents, persons, operators and branches (a config file) |
| [Inlet source: TrackJS](source-trackjs) | `rosetta-studio.inlet-source-trackjs` | `inlet/source-trackjs` | TrackJS errors, and errors grouped by message and by page (a config file) |
| [Inlet source: Transifex](source-transifex) | `rosetta-studio.inlet-source-transifex` | `inlet/source-transifex` | Transifex organizations, projects, resources and translation progress (a config file) |
| [Inlet source: Transistor](source-transistor) | `rosetta-studio.inlet-source-transistor` | `inlet/source-transistor` | Transistor shows, episodes, private podcast subscribers and daily downloads (a config file) |
| [Inlet source: Travis CI](source-travis-ci) | `rosetta-studio.inlet-source-travis-ci` | `inlet/source-travis-ci` | Travis CI repositories, builds, branches and cron jobs (a config file) |
| [Inlet source: Trello](source-trello) | `rosetta-studio.inlet-source-trello` | `inlet/source-trello` | Reads boards, lists, cards, checklists, labels, members and actions of your Trello boards (a config file) |
| [Inlet source: Tremendous](source-tremendous) | `rosetta-studio.inlet-source-tremendous` | `inlet/source-tremendous` | Tremendous orders, rewards, campaigns, funding sources and members (a config file) |
| [Inlet source: Trengo](source-trengo) | `rosetta-studio.inlet-source-trengo` | `inlet/source-trengo` | Trengo users, teams, channels, contacts, tickets and ticket messages (a config file) |
| [Inlet source: Tuleap](source-tuleap) | `rosetta-studio.inlet-source-tuleap` | `inlet/source-tuleap` | Tuleap projects, trackers, artifacts, user groups and Git repositories (a config file) |
| [Inlet source: Turso](source-turso) | `rosetta-studio.inlet-source-turso` | `inlet/source-turso` | Turso databases, groups, members, invites and audit logs (a config file) |
| [Inlet source: Twenty](source-twenty) | `rosetta-studio.inlet-source-twenty` | `inlet/source-twenty` | Twenty CRM companies, people, opportunities, tasks and notes (a config file) |
| [Inlet source: Twilio](source-twilio) | `rosetta-studio.inlet-source-twilio` | `inlet/source-twilio` | Reads messages, calls, recordings, phone numbers and daily usage of a Twilio account (a config file) |
| [Inlet source: Typebot](source-typebot) | `rosetta-studio.inlet-source-typebot` | `inlet/source-typebot` | Typebot workspaces, typebots and chat results (a config file) |
| [Inlet source: Typeform](source-typeform) | `rosetta-studio.inlet-source-typeform` | `inlet/source-typeform` | Reads workspaces, forms, form fields and responses of a Typeform account (a config file) |
| [Inlet source: Typesense](source-typesense) | `rosetta-studio.inlet-source-typesense` | `inlet/source-typesense` | Typesense collections, aliases, API keys, stopword sets and presets (not the documents) (a config file) |
| [Inlet source: Umami](source-umami) | `rosetta-studio.inlet-source-umami` | `inlet/source-umami` | Umami Cloud websites, daily pageviews and visits, sessions and events (a config file) |
| [Inlet source: Umbraco](source-umbraco) | `rosetta-studio.inlet-source-umbraco` | `inlet/source-umbraco` | Umbraco published content and media, through the Content Delivery API (a config file) |
| [Inlet source: UniFi Site Manager](source-unifi-site-manager) | `rosetta-studio.inlet-source-unifi-site-manager` | `inlet/source-unifi-site-manager` | UniFi Site Manager hosts, sites, devices and ISP metrics (a config file) |
| [Inlet source: Unisender](source-unisender) | `rosetta-studio.inlet-source-unisender` | `inlet/source-unisender` | Unisender lists, campaigns, messages, fields and tags (a config file) |
| [Inlet source: Unleash](source-unleash) | `rosetta-studio.inlet-source-unleash` | `inlet/source-unleash` | Unleash projects, feature flags, environments, segments and context fields (a config file) |
| [Inlet source: Upbit](source-upbit) | `rosetta-studio.inlet-source-upbit` | `inlet/source-upbit` | Upbit market list, current tickers and daily candles of chosen markets (a config file) |
| [Inlet source: UpCloud](source-upcloud) | `rosetta-studio.inlet-source-upcloud` | `inlet/source-upcloud` | UpCloud servers, storages, IP addresses, networks and zones (a config file) |
| [Inlet source: Updown.io](source-updown) | `rosetta-studio.inlet-source-updown` | `inlet/source-updown` | Updown.io checks, downtimes, alert recipients and status pages (a config file) |
| [Inlet source: Uploadcare](source-uploadcare) | `rosetta-studio.inlet-source-uploadcare` | `inlet/source-uploadcare` | Uploadcare files, file groups, webhooks and collaborators (a config file) |
| [Inlet source: Upstash](source-upstash) | `rosetta-studio.inlet-source-upstash` | `inlet/source-upstash` | Upstash Redis databases, Vector indexes and teams (a config file) |
| [Inlet source: Uptime.com](source-uptime-com) | `rosetta-studio.inlet-source-uptime-com` | `inlet/source-uptime-com` | Uptime.com checks, alerts, outages, check tags and contacts (a config file) |
| [Inlet source: UptimeRobot](source-uptimerobot) | `rosetta-studio.inlet-source-uptimerobot` | `inlet/source-uptimerobot` | Reads the monitors, monitor logs, alert contacts, maintenance windows and status pages of an UptimeRobot account (a config file) |
| [Inlet source: Uptrends](source-uptrends) | `rosetta-studio.inlet-source-uptrends` | `inlet/source-uptrends` | Uptrends monitors, monitor groups, operators, checkpoints and monitor checks (incremental) (a config file) |
| [Inlet source: US Census Bureau](source-census) | `rosetta-studio.inlet-source-census` | `inlet/source-census` | US Census Bureau Data API: chosen variables of a dataset (like the ACS) by geography and year, with variable labels and datasets (a config file, with hooks) |
| [Inlet source: Userflow](source-userflow) | `rosetta-studio.inlet-source-userflow` | `inlet/source-userflow` | Userflow users, groups, content and content sessions (a config file) |
| [Inlet source: UserVoice](source-uservoice) | `rosetta-studio.inlet-source-uservoice` | `inlet/source-uservoice` | UserVoice suggestions, comments, users, forums, categories, labels and statuses (a config file) |
| [Inlet source: Veeqo](source-veeqo) | `rosetta-studio.inlet-source-veeqo` | `inlet/source-veeqo` | Veeqo orders, products, customers, warehouses, sales channels and suppliers (a config file) |
| [Inlet source: Vercel](source-vercel) | `rosetta-studio.inlet-source-vercel` | `inlet/source-vercel` | Reads the signed-in user, teams, projects, deployments, project environment variable names (never their values), domains, aliases, webhooks and, for a team, its members from Vercel (a config file) |
| [Inlet source: Vikunja](source-vikunja) | `rosetta-studio.inlet-source-vikunja` | `inlet/source-vikunja` | Vikunja projects, tasks, labels and teams (a config file) |
| [Inlet source: Vimeo](source-vimeo) | `rosetta-studio.inlet-source-vimeo` | `inlet/source-vimeo` | Reads the videos, folders and showcases of a Vimeo account (a config file) |
| [Inlet source: Visual Crossing Weather](source-visual-crossing) | `rosetta-studio.inlet-source-visual-crossing` | `inlet/source-visual-crossing` | Visual Crossing daily and hourly weather history and forecast, and current conditions, of chosen places (a config file, with hooks) |
| [Inlet source: Vitally](source-vitally) | `rosetta-studio.inlet-source-vitally` | `inlet/source-vitally` | Reads the accounts, organizations, users, admins, notes, tasks, conversations and NPS responses of a Vitally workspace (a config file) |
| [Inlet source: Voucherify](source-voucherify) | `rosetta-studio.inlet-source-voucherify` | `inlet/source-voucherify` | Voucherify campaigns, vouchers, customers, redemptions, orders and products (a config file) |
| [Inlet source: Vultr](source-vultr) | `rosetta-studio.inlet-source-vultr` | `inlet/source-vultr` | Vultr instances, bare metal servers, block storage, Kubernetes clusters, load balancers, snapshots, billing history and invoices (a config file) |
| [Inlet source: WakaTime](source-wakatime) | `rosetta-studio.inlet-source-wakatime` | `inlet/source-wakatime` | WakaTime daily coding summaries, projects, goals and machines (a config file) |
| [Inlet source: Wave](source-wave) | `rosetta-studio.inlet-source-wave` | `inlet/source-wave` | Reads the businesses, customers, invoices, products and services, chart of accounts and vendors of a Wave account (a config file, with hooks) |
| [Inlet source: Webex](source-webex) | `rosetta-studio.inlet-source-webex` | `inlet/source-webex` | Webex spaces, teams, space memberships, meetings and recordings (a config file) |
| [Inlet source: Webflow](source-webflow) | `rosetta-studio.inlet-source-webflow` | `inlet/source-webflow` | Reads sites, pages, components, CMS collections, their fields and items, assets, forms, form submissions and webhooks of your Webflow sites, and, if you choose, ecommerce products, SKUs and orders (a config file) |
| [Inlet source: Weblate](source-weblate) | `rosetta-studio.inlet-source-weblate` | `inlet/source-weblate` | Weblate projects, components, translation statistics and changes (a config file) |
| [Inlet source: wger](source-wger) | `rosetta-studio.inlet-source-wger` | `inlet/source-wger` | wger fitness weight entries, workout sessions and logs, nutrition plans and diary, and body measurements (a config file) |
| [Inlet source: Windmill](source-windmill) | `rosetta-studio.inlet-source-windmill` | `inlet/source-windmill` | Windmill scripts, flows, apps, schedules, completed jobs, resources, variables and users of a workspace (a config file) |
| [Inlet source: Wise](source-wise) | `rosetta-studio.inlet-source-wise` | `inlet/source-wise` | Wise profiles, balances, transfers and recipients (a config file) |
| [Inlet source: Wistia](source-wistia) | `rosetta-studio.inlet-source-wistia` | `inlet/source-wistia` | Reads the medias, projects and viewing events of a Wistia account (a config file) |
| [Inlet source: Wix](source-wix) | `rosetta-studio.inlet-source-wix` | `inlet/source-wix` | Wix contacts, store products, collections and orders (a config file) |
| [Inlet source: WooCommerce](source-woocommerce) | `rosetta-studio.inlet-source-woocommerce` | `inlet/source-woocommerce` | Reads orders, order line items, products, product variations, product categories, customers, coupons and refunds of a WooCommerce store (a config file, with hooks) |
| [Inlet source: Woodpecker](source-woodpecker) | `rosetta-studio.inlet-source-woodpecker` | `inlet/source-woodpecker` | Woodpecker campaigns, prospects and campaign prospects (a config file) |
| [Inlet source: Wootric](source-wootric) | `rosetta-studio.inlet-source-wootric` | `inlet/source-wootric` | Wootric (InMoment) end users, NPS responses and declines (a config file) |
| [Inlet source: WordPress](source-wordpress) | `rosetta-studio.inlet-source-wordpress` | `inlet/source-wordpress` | Reads the posts, pages, comments, categories, tags, users and media of a WordPress site (a config file) |
| [Inlet source: Workable](source-workable) | `rosetta-studio.inlet-source-workable` | `inlet/source-workable` | Reads jobs, candidates, job activities, members, external recruiters, pipeline stages, disqualification reasons, events and, if you choose, departments and requisitions of a Workable account (a config file, with hooks) |
| [Inlet source: WorkOS](source-workos) | `rosetta-studio.inlet-source-workos` | `inlet/source-workos` | WorkOS organizations, users, organization memberships, directories and SSO connections (a config file) |
| [Inlet source: WP Engine](source-wp-engine) | `rosetta-studio.inlet-source-wp-engine` | `inlet/source-wp-engine` | WP Engine accounts, sites, installs, account users and domains (a config file) |
| [Inlet source: Wrike](source-wrike) | `rosetta-studio.inlet-source-wrike` | `inlet/source-wrike` | Reads the account, contacts, spaces, folders, projects, tasks, time logs, comments, workflows, custom statuses and custom fields of a Wrike account (a config file, with hooks) |
| [Inlet source: Wufoo](source-wufoo) | `rosetta-studio.inlet-source-wufoo` | `inlet/source-wufoo` | Wufoo forms, form fields, entries, reports and users (a config file) |
| [Inlet source: Xendit](source-xendit) | `rosetta-studio.inlet-source-xendit` | `inlet/source-xendit` | Xendit invoices, transactions, payment requests, refunds and payment methods (a config file) |
| [Inlet source: Xero](source-xero) | `rosetta-studio.inlet-source-xero` | `inlet/source-xero` | Reads contacts, invoices, credit notes, payments, bank transactions, accounts and items of a Xero organisation (a config file, with hooks) |
| [Inlet source: YNAB](source-ynab) | `rosetta-studio.inlet-source-ynab` | `inlet/source-ynab` | YNAB budgets, accounts, categories, payees, months and transactions (incremental by date) (a config file) |
| [Inlet source: Yotpo](source-yotpo) | `rosetta-studio.inlet-source-yotpo` | `inlet/source-yotpo` | Reads the reviews and products of a Yotpo store (a config file, with hooks) |
| [Inlet source: Yousign](source-yousign) | `rosetta-studio.inlet-source-yousign` | `inlet/source-yousign` | Yousign signature requests and their signers, contacts, users, workspaces and templates (a config file) |
| [Inlet source: YouTrack](source-youtrack) | `rosetta-studio.inlet-source-youtrack` | `inlet/source-youtrack` | Reads the issues, projects, users, work items and tags of a YouTrack instance (a config file) |
| [Inlet source: YouTube Analytics](source-youtube-analytics) | `rosetta-studio.inlet-source-youtube-analytics` | `inlet/source-youtube-analytics` | Reads the channel, its videos and daily channel, video, country, traffic source, playback location, device and audience reports of a YouTube channel (a config file, with hooks) |
| [Inlet source: Zabbix](source-zabbix) | `rosetta-studio.inlet-source-zabbix` | `inlet/source-zabbix` | Zabbix host groups, hosts, triggers, problems, events, maintenance periods and users (a config file, with hooks) |
| [Inlet source: Zammad](source-zammad) | `rosetta-studio.inlet-source-zammad` | `inlet/source-zammad` | Zammad users, organizations, groups, tickets and ticket articles (a config file) |
| [Inlet source: Zendesk Sell](source-zendesk-sell) | `rosetta-studio.inlet-source-zendesk-sell` | `inlet/source-zendesk-sell` | Reads the contacts, leads, deals, tasks, users, pipelines and stages of a Zendesk Sell account (full refresh). (a config file) |
| [Inlet source: Zendesk Support](source-zendesk) | `rosetta-studio.inlet-source-zendesk` | `inlet/source-zendesk` | Reads tickets, comments, users, organizations, groups, ticket fields and satisfaction ratings (a config file) |
| [Inlet source: Zenefits](source-zenefits) | `rosetta-studio.inlet-source-zenefits` | `inlet/source-zenefits` | Reads the people, employments, departments, locations, vacation types and vacation requests of a Zenefits company (a config file) |
| [Inlet source: Zeplin](source-zeplin) | `rosetta-studio.inlet-source-zeplin` | `inlet/source-zeplin` | Zeplin projects, screens, components, colors, members and styleguides (a config file) |
| [Inlet source: ZITADEL](source-zitadel) | `rosetta-studio.inlet-source-zitadel` | `inlet/source-zitadel` | ZITADEL users, organizations, projects and applications (a config file) |
| [Inlet source: Zoho Books](source-zoho-books) | `rosetta-studio.inlet-source-zoho-books` | `inlet/source-zoho-books` | Reads the contacts, invoices, bills, items, customer payments, expenses and chart of accounts of a Zoho Books organization (a config file, with hooks) |
| [Inlet source: Zoho CRM](source-zoho-crm) | `rosetta-studio.inlet-source-zoho-crm` | `inlet/source-zoho-crm` | Reads leads, contacts, accounts, deals, tasks, calls, meetings, products and users of a Zoho CRM organisation (a config file, with hooks) |
| [Inlet source: Zoho Desk](source-zoho-desk) | `rosetta-studio.inlet-source-zoho-desk` | `inlet/source-zoho-desk` | Reads tickets, contacts, accounts, agents, departments, products and tasks of a Zoho Desk organization in any Zoho data center (a config file, with hooks) |
| [Inlet source: Zoho Invoice](source-zoho-invoice) | `rosetta-studio.inlet-source-zoho-invoice` | `inlet/source-zoho-invoice` | Reads the contacts, invoices, estimates, items, customer payments and expenses of a Zoho Invoice organization (a config file, with hooks) |
| [Inlet source: Zoom](source-zoom) | `rosetta-studio.inlet-source-zoom` | `inlet/source-zoom` | Reads users, groups, scheduled meetings and cloud recordings of a Zoom account (a config file, with hooks) |
| [Inlet source: Zulip](source-zulip) | `rosetta-studio.inlet-source-zulip` | `inlet/source-zulip` | Zulip users, channels, user groups and public channel messages (a config file) |
| [Inlet source: Zuora](source-zuora) | `rosetta-studio.inlet-source-zuora` | `inlet/source-zuora` | Reads accounts, contacts, subscriptions, rate plans and charges, the product catalog, invoices and invoice items, credit memos, payments, refunds and usage of a Zuora tenant (a config file) |
<!-- inlet-list end -->

Each source is its own extension, so a user installs only the connectors they need, and a connector can be released on its own.

## How it works

Inlet has three parts: a source/destination protocol, connectors that speak it, and a sync engine between them. All of it is written from scratch in JavaScript for Rosetta Studio's extension system.

```
 source connector                Inlet core                       destination
 (an extension)                  (rosetta-studio.inlet)               (a Studio connection)

 spec()      ──────────────▶  the form in the Inlet screen
 check(config)  ───────────▶  Test source
 discover(config) ─────────▶  the streams table (catalog)
 read(config, catalog, state) ─▶ RECORD / STATE / LOG / TRACE ─▶  write(): stage table,
                                  runner saves the STATE           commit, then STATE back
                                  the destination hands back
```

- **Spec.** A connector describes its settings as JSON Schema. The Inlet screen draws the form from it, fills in defaults and checks the values. Fields marked `secret: true` go to Studio's keystore, never into a file.
- **Check.** Tests the settings ("Test source" in the screen).
- **Discover.** Lists the streams (tables) with their columns as JSON Schema, the sync modes they support, their primary key and a suggested cursor.
- **Configured catalog.** What the user picked: which streams, and for each one a **sync mode** (full refresh or incremental, with a cursor column) and a **destination sync mode** (overwrite, append, or append with dedup on a primary key).
- **Read.** The source yields messages: `RECORD` (one row), `STATE` (a checkpoint: the cursor value up to which everything was read), `LOG`, and `TRACE` (stream started, running, complete or incomplete; errors with whether the user can fix them).
- **Write.** The destination puts records into a stage table and moves them into the final table at each checkpoint. Only then does it pass the `STATE` back, and only then does Inlet save it. If a sync stops halfway, the next one starts from the last committed checkpoint, so no row is lost; with dedup, no row is doubled either. Overwrite replaces the table only when the stream completes, so a failed sync leaves the old table in place.
- **State.** Saved per stream. A full refresh stream keeps none. **Reset cursors** on a connection's page clears it, so the next sync reads everything again.

The destination built into the core writes through Studio's own connection layer, so every database Studio or a database extension connects to is a possible target. DuckDB is tested end to end; PostgreSQL, Snowflake, MySQL, SQL Server and BigQuery follow their documented SQL and are not tested yet.

## Writing a source connector

### As a config

Most web API sources need no code: a `connector.json` says the form, the sign-in, and for each stream the request, where the records are, the columns, the paging and how to read only what changed, and the core's connector engine runs it. The Zendesk Support, Stripe, GitHub, Airtable, Freshdesk, Pipedrive, Mailchimp, Klaviyo, Asana, Trello, ClickUp, Typeform, Twilio, SendGrid, PayPal, Square, GitLab, Confluence, Chargebee, Recurly, Front, BigCommerce, Recharge, Calendly, SurveyMonkey, Greenhouse, Harvest, Sentry, PagerDuty, Bitbucket, ActiveCampaign, Brevo, Customer.io, Help Scout, Freshsales, Okta, Datadog, Salesloft, Apollo, Copper, Attio, Kustomer, Pendo, Todoist, Coda, Webflow, Contentful, Plausible, Lever, Paddle, Adyen, Zuora, Ramp and Brex sources are built this way; Notion, Intercom, QuickBooks Online, Slack, monday.com, Linear, Zoom, Xero, WooCommerce, Mixpanel, Amplitude, LinkedIn Ads, TikTok Ads, Zoho CRM, Microsoft Advertising, Snapchat Ads, Pinterest Ads, Google Search Console, YouTube Analytics, Braintree, Gorgias, BambooHR, Iterable, Close, Smartsheet, Wrike, New Relic, Auth0, Dropbox, Box, Basecamp, Miro, Gong, Outreach, Marketo, Zoho Desk, Drift, Constant Contact, Campaign Monitor, CircleCI, Azure DevOps, PostHog, Workable, Etsy, Magento, PrestaShop, FreshBooks and Gusto add a few lines of code in hooks. [core/CONNECTORS.md](core/CONNECTORS.md) describes the format; `npm run new:inlet-source -- acme-crm "Acme CRM"` at the repository root starts a new one with its manifest, the `main.js` that registers the config, a test and its `listing.json`. A source adds files only inside its own folder (and its zip in `dist/`): the Inlet entries of `registry.json` and the Inlet tables in the README files and `TESTING.md` are built from each folder after merge.

### In code

A connector is an extension with a main half only. Its `package.json` lists the core as a dependency:

```json
{
  "name": "inlet-source-example",
  "publisher": "you",
  "displayName": "Inlet source: Example",
  "version": "0.1.0",
  "engines": { "rosettaStudio": ">=2.0.0" },
  "main": "main.js",
  "extensionDependencies": ["rosetta-studio.inlet"]
}
```

Its `main.js` gets the core's exports, builds a source from the connector kit and registers it. Pushing the registration onto `api.subscriptions` removes the connector when the extension is switched off.

```js
exports.activate = (api) => {
  const inlet = api.extensions.getExports('rosetta-studio.inlet');
  const { Source, Stream } = inlet.kit;

  class Users extends Stream {
    constructor(config) {
      super({
        name: 'users',
        primaryKey: 'id',
        cursorField: ['updated_at'],     // offered as the cursor; the user can pick another field
        recordsSortedByCursor: true,     // so Inlet may checkpoint in the middle of the stream
        jsonSchema: { type: 'object', properties: { id: { type: 'integer' }, name: { type: 'string' }, updated_at: { type: 'string', format: 'date-time' } } },
      });
      this.config = config;
    }

    async *readRecords({ syncMode, cursorField, streamState }) {
      const since = syncMode === 'incremental' && streamState ? streamState.updated_at : null;
      for await (const page of fetchUsers(this.config, since)) yield* page;   // plain objects
    }
  }

  class ExampleSource extends Source {
    constructor() {
      super({ type: 'source-example', displayName: 'Example', description: 'Reads users from Example.' });
    }
    spec() {
      return { connectionSpecification: { type: 'object', required: ['token'], properties: { token: { type: 'string', title: 'API token', secret: true } } } };
    }
    async checkConnection(config) {
      return (await ping(config)) ? [true] : [false, 'The token was refused'];
    }
    async streams(config) {
      return [new Users(config)];
    }
  }

  api.subscriptions.push(inlet.registerSource(new ExampleSource()));
};
```

The kit does the rest: discover, the read loop, state checkpoints every `stateCheckpointInterval` records, stream status and error reporting. A stream can also split its work with `streamSlices()` (date ranges, partitions), and override `getUpdatedState()` when its state is more than the largest cursor value.

For a SQL database, `inlet.kit.createStudioSqlSource({ type, displayName, connection, quote, typeInfo, discover })` gives the whole source. `connection` holds the login fields and an `open(login)` that connects with the source's own bundled driver, so the source needs no Studio connection and no other extension; the connector only says how to list tables and keys and how each column type is read. (Without `connection`, the form asks for a saved Studio connection of the types in `connectionTypes` instead.) The PostgreSQL, MySQL, SQL Server and Oracle sources are built this way.

For a source that reads a SaaS app's web API, `inlet.kit.http` has what such connectors share: `request()` (JSON in and out, retries on 429 and 5xx with the server's Retry-After, errors marked as settings problems or passing ones), `refreshTokenAuth()` (an OAuth 2.0 refresh token, kept until it runs out), `serviceAccountAuth()` (a Google service account key, its token request signed with Node's crypto), and day windows for incremental reports that read the last days again (`dayWindows()`, `reportStartDay()`). The Stripe, Salesforce, Google Ads, Facebook Ads and Google Analytics 4 sources are built on it. For tests, `INLET_HTTP_REDIRECT` sends an API's origin to a local server; [`core/tests/support/recordedApiSource.js`](core/tests/support/recordedApiSource.js) runs a connector end to end against recorded responses.

For a source that reads folders of files, `inlet.kit.files` does the reading: give `files.fileStreams(provider, config.streams)` a provider with `list()` (each file's `path`, `relative` path, `size` and `modified` time) and `open(path)` (a readable stream), and it returns one stream per file group, with CSV, TSV, JSON lines and JSON parsing, gzip, type sampling, the `_file_*` columns and incremental reads by modified time. `files.groupsSpec()` gives the form fields for the groups. The SFTP and Amazon S3 sources are a provider each on top of it.

A source whose columns come from a sample (files, documents) can define `useSchema(jsonSchema)` on its streams: before a stream is read, the core passes it the schema saved in the connection's catalog, which the destination's tables were made from, so values are read to match it.

For SQL databases, `inlet.kit.SqlTableStream` reads a table in stable pages (full refresh) or past a cursor up to a snapshot of its maximum (incremental), and only checkpoints cursor values whose rows have all been read. The DuckDB source is built on it; a connector gives it a small dialect (quoting, literals, how to select and parse a column). `inlet.studio.query(connectionId, sql)` runs SQL on a Studio connection, and `inlet.studio.queryWith(connection, sql)` through any Studio connection type, so a source for a database Studio already connects to bundles no driver.

A source that does not want the kit can give a plain object with `type`, `spec()`, `check(config)`, `discover(config)` and an async generator `read(config, catalog, state)` that yields protocol messages (`inlet.protocol.message` builds them). A destination is registered the same way with `inlet.registerDestination({ type, spec, check, write })`, where `write(config, catalog, messages)` is an async generator that yields each `STATE` once what came before it is stored.

Tests: `node --test` in the connector's folder. The core's [`tests/support/studio.js`](core/tests/support/studio.js) has a stand-in for the extension API and, with `@duckdb/node-api`, a real DuckDB behind Studio's connection layer, so a connector can be tested end to end without the app (see [`source-duckdb/tests/e2e.test.js`](source-duckdb/tests/e2e.test.js)).

## Where the code comes from

Everything in `inlet/` was written for this repository: the protocol (`core/lib/protocol.js`), the connector kit (`core/lib/kit.js`, `core/lib/sql.js`), the connector engine and its config format and expression language (`core/lib/declarative.js`, `core/lib/expr.js`), the destination (`core/lib/destination.js`), the sync engine, storage, scheduler and screen, and the DuckDB source. No third-party code is copied, and the extensions depend on nothing but Rosetta Studio's extension API.
