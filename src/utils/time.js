export const formatTimestamp = (timestamp) => {
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return `${date.getHours()}:${date.getMinutes()}`;
};
