export const errorMessage = async (res, statuscode, message, data = null) => {
  return res.status(statuscode).json({
    status: false,
    statuscode,
    path: res?.req.url,
    method: `http://localhost:4000/api ${res?.req.method}`,
    message,
    data,
  });
};
