const { chromium } = require('playwright');
const fs = require('fs');
 
async function processLink() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
 
  try {
    console.log("[INFO] Navigating to login page...");
    await page.goto('https://sidharth-housing.web.app');
    await page.waitForLoadState('networkidle');
 
    console.log("[INFO] Filling login credentials...");
    await page.getByLabel("Email").click();
    await page.getByLabel("Email").fill('veeramani.v@propsmile.com');
    await page.locator('input[name="password"]').fill('Propsmile@123');
 
    console.log("[INFO] Clicking login and waiting for response...");
    const [response] = await Promise.all([
      page.waitForResponse(resp => resp.url().includes("/api/app/login") && resp.status() === 200, { timeout: 10000 }),
      page.getByRole("button", { name: "Login" }).click()
    ]);
 
    const data = await response.json();
    const errorText = data.message;
    const statusCode = data.status;
    console.log(`[INFO] Login response message: ${errorText}, status: ${statusCode}`);
 
    if (errorText === 'email address or password is invalid') {
      console.log("[LOGIN FAILED] Message from site: email or password incorrect");
      const screenshot = await page.screenshot({ path: 'login_failed.png', fullPage: true });
      await browser.close();
      return {
        error: 'email or password incorrect',
        screenshotPath: 'login_failed.png'
      };
    }
 
    console.log("[INFO] Login successful. Navigating to follow-up form...");
    await page.goto("https://sidharth-housing.web.app/app/portal/follow-up");
    await page.getByRole("button", { name: "Add New" }).click();
    await page.locator('text=Single Lead').click();
    await page.waitForLoadState('networkidle');
 
    console.log("[INFO] Filling lead form...");
    await page.getByPlaceholder("Enter Client Name").click();
    await page.getByPlaceholder("Enter Client Name").fill('Arun Kumar');
    await page.getByLabel("Phone Number").fill('9526782344');
    await page.getByLabel("Email").fill('arun@mail.com');
 
    console.log("[INFO] Selecting project: Crown");
    await page.click('text=Select Project');
    await page.getByRole("option", { name: 'Crown' }).click();
 
    console.log("[INFO] Selecting BHK Type: 2 BHK");
    await page.click('text=Select BHK Type');
    await page.getByRole("option", { name: "2 BHK" }).click();
 
    console.log("[INFO] Taking screenshot before submission...");
    await page.screenshot({ path: 'before_submit.png', fullPage: true });
 
    console.log("[INFO] Submitting the form...");
    await page.waitForSelector("div[role='dialog']");
    // Update the selector to target the Submit button more precisely
    await page.locator("div[role='dialog']").locator("button:has-text('Submit')").click({ timeout: 5000 });
   
    // Add a small delay to ensure click action completes
    await page.waitForTimeout(1000);
   
    // Wait for network activity to settle after submission
    await page.waitForLoadState('networkidle');
    console.log("[INFO] Form submitted successfully.");
 
    await browser.close();
    return {
      error: null,
      screenshotPath: 'before_submit.png'
    };
 
  } catch (err) {
    console.error(`[EXCEPTION] ${err}`);
    try {
      await page.screenshot({ path: 'error_screenshot.png', fullPage: true });
    } catch (screenshotErr) {
      console.error("[ERROR] Failed to take screenshot on exception.");
    }
    await browser.close();
    return {
      error: err.message,
      screenshotPath: 'error_screenshot.png'
    };
  }
}
 
processLink().then(res => console.log("Result:", res));