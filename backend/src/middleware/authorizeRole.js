
export const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    // Pastikan pengguna sudah melewati verifyToken
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Akses ditolak. Silakan login terlebih dahulu."
      });
    }

    // Periksa apakah role pengguna diizinkan
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Akses ditolak. Kamu tidak memiliki izin."
      });
    }

    next();
  };
};
