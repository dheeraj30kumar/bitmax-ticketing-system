
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
    const apiKey = process.env.GOOGLE_SCRIPT_SECRET;

    if (!scriptUrl || !apiKey) {
      throw new Error("Google Apps Script environment variables are missing");
    }

    if (!to || !subject || (!html && !text)) {
      throw new Error("Missing required email details");
    }

    console.log("Sending email through Google Apps Script...");
    console.log("Recipient:", to);

    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        apiKey,
        to,
        subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(30000),
    });

    const responseText = await response.text();

    // Diagnostic logs
    console.log("Apps Script HTTP status:", response.status);
    console.log("Apps Script response URL:", response.url);
    console.log(
      "Apps Script content type:",
      response.headers.get("content-type")
    );
    console.log(
      "Apps Script response body:",
      responseText.slice(0, 1500)
    );

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Invalid Apps Script response: ${responseText.slice(0, 300)}`
      );
    }

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Google Apps Script failed to send email"
      );
    }

    console.log("Email sent successfully through Google Apps Script:", to);

    return {
      success: true,
      message: result.message,
    };

  } catch (error) {
    console.error("Email sending failed:", {
      message: error.message,
      code: error.code,
    });

    throw new Error(`Failed to send email: ${error.message}`);
  }
};

export default sendEmail;
