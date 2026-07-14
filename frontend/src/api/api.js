import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const client = axios.create({ baseURL: API_BASE });

export const getProjects = (params = {}) => client.get("/projects", { params });

export const getProjectById = (id) => client.get(`/projects/${id}`);

export const getProjectByShareId = (shareId) => client.get(`/projects/share/${shareId}`);

export const createProject = (formData) =>
  client.post("/projects", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateProject = (id, formData) =>
  client.put(`/projects/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteProject = (id) => client.delete(`/projects/${id}`);

export default client;
