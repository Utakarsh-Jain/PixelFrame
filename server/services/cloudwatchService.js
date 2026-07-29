import {
  CreateLogGroupCommand,
  CreateLogStreamCommand,
  PutLogEventsCommand,
  DescribeLogStreamsCommand,
} from '@aws-sdk/client-cloudwatch-logs';
import { cloudWatchClient, LOG_GROUP_NAME, LOG_STREAM_NAME } from '../config/aws.js';

let sequenceToken = null;
let isInitialized = false;

/**
 * Initialize CloudWatch Log Group and Log Stream if they don't exist.
 */
async function initCloudWatch() {
  if (isInitialized) return;

  try {
    // 1. Create Log Group (ignore if exists)
    try {
      await cloudWatchClient.send(
        new CreateLogGroupCommand({ logGroupName: LOG_GROUP_NAME })
      );
    } catch (err) {
      if (err.name !== 'ResourceAlreadyExistsException') {
        // Log group might already exist, continue
      }
    }

    // 2. Create Log Stream (ignore if exists)
    try {
      await cloudWatchClient.send(
        new CreateLogStreamCommand({
          logGroupName: LOG_GROUP_NAME,
          logStreamName: LOG_STREAM_NAME,
        })
      );
    } catch (err) {
      if (err.name !== 'ResourceAlreadyExistsException') {
        // Log stream might already exist
      }
    }

    // 3. Fetch sequence token if stream already had logs
    const describeStream = await cloudWatchClient.send(
      new DescribeLogStreamsCommand({
        logGroupName: LOG_GROUP_NAME,
        logStreamNamePrefix: LOG_STREAM_NAME,
      })
    );

    const stream = describeStream.logStreams?.find(
      (s) => s.logStreamName === LOG_STREAM_NAME
    );
    if (stream?.uploadSequenceToken) {
      sequenceToken = stream.uploadSequenceToken;
    }

    isInitialized = true;
    console.log(`☁️  CloudWatch Logging initialized → Group: ${LOG_GROUP_NAME}`);
  } catch (error) {
    console.warn('⚠️  CloudWatch initialization warning:', error.message);
    // Don't crash app if CloudWatch fails locally
  }
}

/**
 * Send a log event to CloudWatch Logs.
 * @param {string} level - 'INFO' | 'WARN' | 'ERROR'
 * @param {string} message - Log message
 * @param {object} [metadata] - Additional contextual data
 */
export async function logToCloudWatch(level, message, metadata = {}) {
  const timestamp = Date.now();
  const logMessage = JSON.stringify({
    timestamp: new Date(timestamp).toISOString(),
    level,
    message,
    ...metadata,
  });

  // Always log to stdout console
  console.log(`[CloudWatch ${level}] ${message}`);

  try {
    await initCloudWatch();

    const params = {
      logGroupName: LOG_GROUP_NAME,
      logStreamName: LOG_STREAM_NAME,
      logEvents: [
        {
          message: logMessage,
          timestamp,
        },
      ],
    };

    if (sequenceToken) {
      params.sequenceToken = sequenceToken;
    }

    const command = new PutLogEventsCommand(params);
    const response = await cloudWatchClient.send(command);
    sequenceToken = response.nextSequenceToken;
  } catch (err) {
    if (err.name === 'InvalidSequenceTokenException') {
      sequenceToken = err.expectedSequenceToken;
    } else {
      console.warn('⚠️  Failed to send log to CloudWatch:', err.message);
    }
  }
}
