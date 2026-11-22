// DEMO_BACKEND_URL points the store at any demo backend (Node, PHP, .NET or Java).
export default {
  '/api': {
    target: process.env.DEMO_BACKEND_URL || 'http://127.0.0.1:4300',
    secure: false,
  },
};
