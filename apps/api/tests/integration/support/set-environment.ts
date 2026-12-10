// Custom Modules
import { applyEnvironment, workerEnvironment } from './environment';

applyEnvironment();
Object.assign(process.env, workerEnvironment(process.env.JEST_WORKER_ID));
