export function getMe(req, res) {
  res.json(req.user);
}
