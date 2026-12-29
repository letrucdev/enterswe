import { ConsoleLogger } from '@nestjs/common';

// #region json
const logger = new ConsoleLogger('Order', { json: true, redact: ['phone'] });

logger.log('Order received', { orderId: 7, phone: '0900000000' });
logger.warn('Receipt printer is slow', { orderId: 7, ms: 900 });
// #endregion json
