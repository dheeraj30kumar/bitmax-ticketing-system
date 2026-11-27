import bcrypt from "bcryptjs";

const password = "YourNewPassword123";

const storedHash =
  "$2b$12$FKcftBGtmUQtZqBFj3eBr.WXLd79TlpCVO4BwlBiJTU0v12WkssGG";

const result = await bcrypt.compare(password, storedHash);

console.log("Password matches:", result);