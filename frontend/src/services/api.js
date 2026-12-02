import axios from "axios";

const API = axios.create({
  baseURL: "https://resolveai-ekpp.onrender.com",
});

export default API;