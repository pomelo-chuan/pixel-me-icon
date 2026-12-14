# Releasing Pixel Me Icon

The public npm package `@pixel-me/icon`, Swift package tag and Android library share the version in `package.json`. Only stable `vMAJOR.MINOR.PATCH` tags trigger [Release](workflows/release.yml).

## Before opening the repository

Review the history for secrets and private data. Confirm the copyright notice and distribution rights for the code, icon artwork, logos and design files. Make the repository public, enable Issues and private vulnerability reporting, and restrict creation and modification of `v*` tags to maintainers.

## Prepare the commit

For subsequent releases, run `npm version patch --no-git-tag-version` or choose `minor` or `major` as appropriate. Update `CHANGELOG.md` with the release date and migration notes. Run `npm ci`, `npm run verify` and `npm run test:web`. Commit the manifests, changelog and regenerated outputs together. Wait for all checks on the release commit to pass.

## First npm publication

1. Open **Actions → Verify icons** for the release commit on `main`, or use **Run workflow** to start a fresh check. Confirm that every job passed. Download `npm-package` from that run and extract the ZIP.
2. In the extracted directory, use an npm account with two-factor authentication and permission to create packages in the `pixel-me` organization. Confirm that the dry run shows `@pixel-me/icon@1.1.0` before publishing.

   ```sh
   npm login --registry=https://registry.npmjs.org/
   npm whoami --registry=https://registry.npmjs.org/
   npm publish ./pixel-me-icon-1.1.0.tgz --registry=https://registry.npmjs.org/ --access public --ignore-scripts --dry-run
   npm publish ./pixel-me-icon-1.1.0.tgz --registry=https://registry.npmjs.org/ --access public --ignore-scripts
   ```

3. Tag the same commit using the steps below. The workflow compares the registry's SHA-512 integrity with the tested archive before creating the GitHub release. This check skips publication and therefore does not validate a trusted publisher.

## Enable automatic npm publishing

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

Check the npm version and GitHub downloads. The release includes the npm archive, Android AAR and resource ZIP, design master and preview, license and `SHA256SUMS`. Swift Package Manager resolves the Git tag directly.

## Recover a failed release

Re-run failed jobs to reuse the original artifacts. An existing npm version must match the tested archive byte for byte. Investigate any mismatch before proceeding. Publish corrections under a new version and tag. A retry replaces assets on a draft release and skips an already published GitHub release.
