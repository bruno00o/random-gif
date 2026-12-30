# Changelog

## [1.6.0](https://github.com/bruno00o/random-gif/compare/v1.5.2...v1.6.0) (2026-12-30)


### Features

* turn the home page into a playable guess game and credit klipy ([#20](https://github.com/bruno00o/random-gif/issues/20)) ([b0e2c23](https://github.com/bruno00o/random-gif/commit/b0e2c232ce3a4175e0cc8029ac0c30265a85479d))

## [1.5.2](https://github.com/bruno00o/random-gif/compare/v1.5.1...v1.5.2) (2026-12-30)


### Bug Fixes

* limit public api calls and tell outages from missing gifs ([#18](https://github.com/bruno00o/random-gif/issues/18)) ([b3a9005](https://github.com/bruno00o/random-gif/commit/b3a90050bdf8b2be32e67b9b06acb458d075bb02))

## [1.5.1](https://github.com/bruno00o/random-gif/compare/v1.5.0...v1.5.1) (2026-12-29)


### Bug Fixes

* patch security vulnerabilities in dependencies ([beeb21b](https://github.com/bruno00o/random-gif/commit/beeb21bf04aaeb2a9f0e06aa57e4735825d21134))

## [1.5.0](https://github.com/bruno00o/random-gif/compare/v1.4.0...v1.5.0) (2026-10-30)


### Features

* add guess the word game ([20114ed](https://github.com/bruno00o/random-gif/commit/20114ed799110d7a5c61c7eff0f7387a34af6eb4))

## [1.4.0](https://github.com/bruno00o/random-gif/compare/v1.3.0...v1.4.0) (2026-10-30)


### Features

* translate the bot into french ([fa269dd](https://github.com/bruno00o/random-gif/commit/fa269dda5712fde04b7ee388aaeb7c6c10e75d01))

## [1.3.0](https://github.com/bruno00o/random-gif/compare/v1.2.4...v1.3.0) (2026-10-30)


### Features

* add reroll button to random gif messages ([d70614b](https://github.com/bruno00o/random-gif/commit/d70614b728e3ce0d03981ae93a4ac7286df632f3))

## [1.2.4](https://github.com/bruno00o/random-gif/compare/v1.2.3...v1.2.4) (2026-10-30)


### Bug Fixes

* update dependencies to patch security alerts ([8528eb7](https://github.com/bruno00o/random-gif/commit/8528eb789bda7eee31f279c6a21dbc75091bfa2d))

## [1.2.3](https://github.com/bruno00o/random-gif/compare/v1.2.2...v1.2.3) (2026-10-22)


### Bug Fixes

* run on patched node 24.22.1 ([#6](https://github.com/bruno00o/random-gif/issues/6)) ([004a93d](https://github.com/bruno00o/random-gif/commit/004a93dc789023a36be7e7f2a09c43724848d586))

## [1.2.2](https://github.com/bruno00o/random-gif/compare/v1.2.1...v1.2.2) (2026-06-30)


### Bug Fixes

* **api:** replace shut-down Tenor API with Klipy GIF provider ([1dfc3c1](https://github.com/bruno00o/random-gif/commit/1dfc3c18e325727745c0e2552e129e59837ec09f))

## [1.2.1](https://github.com/bruno00o/random-gif/compare/v1.2.0...v1.2.1) (2026-06-30)


### Bug Fixes

* **deps:** patch security advisories and update dependencies ([b91bf6c](https://github.com/bruno00o/random-gif/commit/b91bf6cd2e40521be6fee07b765693d5ee46373c))

## [1.2.0](https://github.com/bruno00o/random-gif/compare/v1.1.1...v1.2.0) (2026-04-19)


### Features

* add 'Reveal word' message context menu to show the word behind any GIF ([6ab7269](https://github.com/bruno00o/random-gif/commit/6ab726900dba7d15fc52106989d5aa886a0c7c9e))
* add per-user history, stats and privacy commands backed by SQLite ([fa2f9db](https://github.com/bruno00o/random-gif/commit/fa2f9db29c686bec37c6eb6a42350283007a5e64))

## [1.1.1](https://github.com/bruno00o/random-gif/compare/v1.1.0...v1.1.1) (2026-04-19)


### Bug Fixes

* handle empty Tenor results and clamp numberOfResults to [1, 50] ([b838764](https://github.com/bruno00o/random-gif/commit/b838764eb344ebfee8e7f5a7b3183a3fd6bf7a5d))

## [1.1.0](https://github.com/bruno00o/random-gif/compare/v1.0.0...v1.1.0) (2026-04-18)


### Features

* migrate backend to TypeScript + ESM, swap Express for Hono, add Vitest ([e387f9a](https://github.com/bruno00o/random-gif/commit/e387f9ab3abc4081a9c2cc5320a7c0388bc0cb65))


### Bug Fixes

* bump deps to patch CVEs and upgrade to Node 24 ([0c7514a](https://github.com/bruno00o/random-gif/commit/0c7514a0198168195845d5ebbb2207b23fe0f166))
