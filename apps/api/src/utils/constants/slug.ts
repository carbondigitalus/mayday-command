/** What a slug may look like: lowercase letters and digits, in words joined by single hyphens, such as `buildings` or
 * `it-support`. Department codes and tag slugs both use it. Email subject triggers such as `[dept:buildings]` match
 * against department codes, so a slug can't hold spaces, brackets or colons. */
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export default slugPattern;
