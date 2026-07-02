const requireScope = (requiredScope) => {
  return (req, res, next) => {
    const scopes = req.user.scope.split(" ");

    if (!scopes.includes(requiredScope)) {
      return res.status(403).json({
        message: `Missing required scope: ${requiredScope}`,
      });
    }

    next();
  };
};

export default requireScope;
