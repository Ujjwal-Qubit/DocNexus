import api from "./axios";

export const getGraph = async () => {
  const response = await api.get("/graph");
  return response.data;
};

export const getNodeDetails = async (nodeId: string) => {
  const response = await api.get(`/graph/node/${nodeId}`);
  return response.data;
};
