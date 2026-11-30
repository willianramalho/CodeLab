const notificationService = require('./notificationService');
const { success } = require('../../middlewares/apiResponse');
const { parsePagination } = require('../../utils/pagination');
const { parseId } = require('../../utils/parseId');

// O userId vem SEMPRE do token (req.user.id), nunca da URL nem do corpo: cada
// pessoa só lê e marca as próprias notificações.

exports.getMyNotifications = async (req, res) => {
    const { page, limit } = parsePagination(req.query);

    const notifications = await notificationService.getUserNotifications(req.user.id, page, limit);

    return success(res, notifications);
};

// Num OBJETO ({ unreadCount: 3 }), não o número solto: a resposta pode ganhar
// campos depois sem quebrar quem já a lê.
exports.getUnreadCount = async (req, res) => {
    const unreadCount = await notificationService.getUnreadCount(req.user.id);

    return success(res, { unreadCount });
};

exports.markAsRead = async (req, res) => {
    const id = parseId(req.params.id, 'notificação');

    const result = await notificationService.markAsRead(id, req.user.id);

    return success(res, result, 'Notificação marcada como lida.');
};
