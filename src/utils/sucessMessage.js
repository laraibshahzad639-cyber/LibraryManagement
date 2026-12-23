export const sucessMessage = async (res, statuscode, message, data = null) => {
  return res.status(statuscode).json({
    status: true,
    statuscode,
    method: res?.req.method,
    path: `http://localhost:4000/api${res?.req.url} `,
    message,
    data,
  });
};
