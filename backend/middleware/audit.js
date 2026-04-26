import AuditLog from '../models/AuditLog.js';

export const auditMiddleware = async (req, res, next) => {
  const originalJson = res.json;

  res.json = function (data) {
    // Log all actions, not just successful ones
    const logAction = shouldLogAction(req.method, req.path);
    
    if (logAction && (req.user || req.path.includes('auth'))) {
      const action = determineAction(req.method, req.path);
      const metadata = extractMetadata(req.method, req.path, req.body, req.user);
      
      AuditLog.create({
        userId: req.user?._id || null,
        userName: req.user?.name || 'Guest',
        action: action,
        metadata: metadata,
        role: req.user?.role || 'guest',
        ipAddress: req.ip,
      }).catch(err => console.error('Audit log error:', err));
    }
    return originalJson.call(this, data);
  };

  next();
};

function shouldLogAction(method, path) {
  const importantPaths = [
    'auth/login',
    'auth/register',
    'votes/cast',
    'voters/verify',
    'admin',
    'elections',
  ];
  return importantPaths.some(p => path.includes(p));
}

function determineAction(method, path) {
  if (path.includes('login')) return 'Login';
  if (path.includes('register')) return 'User Registration';
  if (path.includes('votes/cast')) return 'Vote Cast';
  if (path.includes('verify-voter')) return 'Voter Verified';
  if (path.includes('candidate') && method === 'POST') return 'Candidate Added';
  if (path.includes('election') && method === 'POST') return 'Election Created';
  if (path.includes('election') && method === 'PATCH') return 'Election Updated';
  if (path.includes('admin') && method === 'POST') return 'Admin Action';
  if (path.includes('admin') && method === 'PATCH') return 'Admin Update';
  return `${method} ${path}`;
}

function extractMetadata(method, path, body, user) {
  try {
    const data = {};
    
    if (path.includes('auth')) {
      data.email = body?.email;
      data.type = path.includes('login') ? 'Login' : 'Registration';
    }
    if (path.includes('votes')) {
      data.electionId = body?.electionId;
      data.candidateId = body?.candidateId?.substring?.(0, 8);
    }
    if (path.includes('voters') && body?.userId) {
      data.verifiedUser = body.userId.substring(0, 8);
    }
    
    return JSON.stringify(data);
  } catch (err) {
    return JSON.stringify({ timestamp: new Date().toISOString() });
  }
}
