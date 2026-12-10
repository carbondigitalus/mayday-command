/** Loaded into the API process with `node -r`, ahead of its own code: turns the request rate limits off, which one
 * browser signing in again and again would otherwise hit. Account lockouts are separate and stay on. The API has no
 * setting for this, on purpose, so the tests replace the limiter's counter instead. */
const { ThrottlerStorageService } = require(require.resolve('@nestjs/throttler', { paths: [process.cwd()] }));

ThrottlerStorageService.prototype.increment = async () => ({
    isBlocked: false,
    timeToBlockExpire: 0,
    timeToExpire: 0,
    totalHits: 1
});
