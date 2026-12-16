# Releasing Pixel Me Icon

The public npm package `@pixel-me/icon`, Swift package tag and Android library share the version in `package.json`. Pushing a `v*` tag triggers [Release](workflows/release.yml). The workflow accepts stable `vMAJOR.MINOR.PATCH` tags that match the package version.

## Before opening the repository

Review the history for secrets and private data. Confirm the copyright notice and distribution rights for the code, icon artwork, logos and design files. Make the repository public, enable Issues and private vulnerability reporting, and restrict creation and modification of `v*` tags to maintainers.

## Write release notes

Record user-visible changes under `## [Unreleased]` in [CHANGELOG.md](../CHANGELOG.md). Follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and use only the sections that apply, in order: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` and `Security`.

For icon changes, list new names by use case and count each name once across both styles. Call out redraws, renames and removals. When users need to act, add an `Upgrading from X.Y.Z` section with steps for affected platforms, including exhaustive Swift switches, copied Android resources and custom Iconify subsets.

Choose the next version using [Semantic Versioning](https://semver.org/). Use a patch for compatible fixes, a minor release for compatible additions and a major release for breaking changes. Check source compatibility on all supported platforms.

At release time, move the pending entries under `## [X.Y.Z] - YYYY-MM-DD` and leave an empty `Unreleased` heading above them. Link the new version to the comparison between the previous and new tags. Update the `Unreleased` link to compare the new tag with `HEAD`.

## Prepare the commit

For subsequent releases, run `npm version patch --no-git-tag-version` or choose `minor` or `major` as appropriate. Update `CHANGELOG.md` with the release date and migration notes. Run `npm ci`, `npm run verify` and `npm run test:web`. Commit the manifests, changelog and regenerated outputs together. Wait for all checks on the release commit to pass.

## Enable automatic npm publishing

The first release, [v1.1.0](https://github.com/pomelo-chuan/pixel-me-icon/releases/tag/v1.1.0), was already on npm when the tag was pushed. The workflow verified the archive integrity and skipped `npm publish`. The first new version published by GitHub Actions will validate the OIDC connection.

Set up [GitHub Actions trusted publishing](https://docs.npmjs.com/trusted-publishers/) within two days before the first automated release. In `@pixel-me/icon` → Settings → Trusted publishing, select GitHub Actions, set owner `pomelo-chuan`, repository `pixel-me-icon`, workflow `release.yml`, leave the environment empty and allow direct `npm publish`. Alternatively, use npm 11.15.0 or later with the maintainer account and 2FA.

```sh
npm trust github @pixel-me/icon --repo pomelo-chuan/pixel-me-icon --file release.yml --allow-publish
```

Push a new version tag within two days of setup so that the first successful OIDC publication activates the configuration. Recreate expired configurations. The workflow uses GitHub-hosted runners with Node 24 and npm 11.5.1 or later.

## Publish a tag

From a clean checkout of the verified commit, run these commands. Pushing the tag publishes any missing npm version automatically.

```sh
version=$(node -p "require('./package.json').version")
git tag -a "v$version" -m "Pixel Me Icon $version"
git push origin "refs/tags/v$version"
```

## Verify the release

Check the [npm package](https://www.npmjs.com/package/@pixel-me/icon) and [GitHub downloads](https://github.com/pomelo-chuan/pixel-me-icon/releases). Confirm that `latest` matches the release and test the registry download with a fresh cache. Run this in the same shell as the tag commands.

```sh
npm view @pixel-me/icon@latest version --registry=https://registry.npmjs.org/
test_dir=$(mktemp -d)
npm install --prefix "$test_dir" --cache "$test_dir/cache" --registry=https://registry.npmjs.org/ --ignore-scripts "@pixel-me/icon@$version"
(cd "$test_dir" && node -e "for (const style of ['pixel', 'smooth']) console.log(require('@pixel-me/icon/iconify/' + style + '.json').prefix)")
```

Expect `pixel-me-icon` and `pixel-me-icon-smooth`. If the registry lists the version but the archive returns HTTP 404, retry the download before attempting another release.

The release includes the npm archive, Android AAR and resource ZIP, design master and preview, license and `SHA256SUMS`. Swift Package Manager resolves the Git tag directly.

## Recover a failed release

Re-run failed jobs to reuse the original artifacts. An existing npm version must match the tested archive byte for byte. Investigate any mismatch before proceeding. Publish corrections under a new version and tag. A retry replaces assets on a draft release and skips an already published GitHub release.
