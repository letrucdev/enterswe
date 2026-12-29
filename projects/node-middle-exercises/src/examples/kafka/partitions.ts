import { type PartitionMetadata, Partitioners } from 'kafkajs';

const choosePartition = Partitioners.DefaultPartitioner();

/** What a broker would answer: every partition is there. */
const allReady = (count: number): PartitionMetadata[] =>
  Array.from({ length: count }, (_, partitionId) => ({
    partitionId,
    partitionErrorCode: 0,
    leader: 1,
    replicas: [1],
    isr: [1],
  }));

// #region partition
/** The partition KafkaJS chooses for a key, without asking Kafka. */
export function partitionOf(key: string, partitions: number): number {
  return choosePartition({ topic: 'drinks', partitionMetadata: allReady(partitions), message: { key, value: null } });
}
// #endregion partition
