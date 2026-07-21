type MaxRecipient = { chatId: string } | { userId: string };

type MaxNotification = {
  title: string;
  lines: string[];
  dashboardPath?: string;
};

function getRecipient(): MaxRecipient | null {
  const chatId = process.env.MAX_CHAT_ID?.trim();
  const userId = process.env.MAX_USER_ID?.trim();

  if (chatId) return { chatId };
  if (userId) return { userId };
  return null;
}

export function isMaxConfigured() {
  return Boolean(process.env.MAX_BOT_TOKEN?.trim() && getRecipient());
}

export async function sendMaxNotification(notification: MaxNotification) {
  const token = process.env.MAX_BOT_TOKEN?.trim();
  const recipient = getRecipient();

  if (!token || !recipient) {
    throw new Error("MAX notifications are not configured");
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const dashboardUrl = notification.dashboardPath && siteUrl ? `${siteUrl}${notification.dashboardPath}` : undefined;
  const params = new URLSearchParams("chatId" in recipient ? { chat_id: recipient.chatId } : { user_id: recipient.userId });
  const response = await fetch(`https://platform-api2.max.ru/messages?${params.toString()}`, {
    method: "POST",
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: [`**${notification.title}**`, ...notification.lines].join("\n"),
      format: "markdown",
      notify: true,
      ...(dashboardUrl
        ? {
            attachments: [
              {
                type: "inline_keyboard",
                payload: { buttons: [[{ type: "link", text: "Открыть дашборд", url: dashboardUrl }]] },
              },
            ],
          }
        : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`MAX API responded with ${response.status}`);
  }
}
