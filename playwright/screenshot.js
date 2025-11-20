const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  // Launch browser
  const browser = await chromium.launch({
    headless: false // Set to true for headless mode
  });
  
  // Create new context
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  
  // Create new page
  const page = await context.newPage();
  
  try {
    // URL from command line argument or environment variable or default
    const url = process.argv[2] || process.env.URL || 'http://localhost';
    console.log(`Opening ${url}...`);
    
    await page.goto(url, {
      waitUntil: 'networkidle', // Wait until network activity is finished
      timeout: 30000 // 30 seconds timeout
    });
    
    // Wait briefly for the page to fully load
    await page.waitForTimeout(2000);
    
    // Perform login: enter username
    console.log('Searching for username input field...');
    
    // Try various selectors for username input field
    const usernameSelectors = [
      'input[name="username"]',
      'input[name="user"]',
      'input[type="text"]',
      'input[id*="user"]',
      'input[placeholder*="user" i]',
      'input[placeholder*="name" i]',
      '#username',
      '#user'
    ];
    
    let usernameField = null;
    for (const selector of usernameSelectors) {
      try {
        usernameField = await page.locator(selector).first();
        if (await usernameField.isVisible({ timeout: 1000 })) {
          console.log(`Input field found: ${selector}`);
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    if (usernameField) {
      await usernameField.fill('MO');
      console.log('Username "MO" entered');
      
      // Wait briefly before searching for the button
      await page.waitForTimeout(500);
      
      // Try various selectors for login button
      const loginButtonSelectors = [
        'button[type="submit"]',
        'button:has-text("Anmelden")',
        'button:has-text("Login")',
        'input[type="submit"]',
        'button[id*="login"]',
        'button[id*="submit"]',
        'button[class*="login"]',
        'button[class*="submit"]',
        '#login',
        '#submit',
        'form button',
        'form input[type="submit"]'
      ];
      
      let loginButton = null;
      for (const selector of loginButtonSelectors) {
        try {
          loginButton = await page.locator(selector).first();
        if (await loginButton.isVisible({ timeout: 1000 })) {
          console.log(`Login button found: ${selector}`);
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    if (loginButton) {
      await loginButton.click();
      console.log('Clicked on "Login"');
      
      // Wait until the page is loaded after login
      await page.waitForLoadState('networkidle', { timeout: 10000 });
      await page.waitForTimeout(2000);
      console.log('Login completed, waiting for full page load...');
    } else {
      console.log('Warning: Login button not found, taking screenshot of login page');
    }
  } else {
    console.log('Warning: Username input field not found, taking screenshot without login');
  }
  
  // Create screenshots directory if it doesn't exist
  const screenshotsDir = 'screenshots';
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
    console.log(`Directory created: ${screenshotsDir}`);
  }
  
  // Find available filename (with index if file exists)
    function getAvailableFilename(baseName, directory) {
      const ext = path.extname(baseName);
      const nameWithoutExt = path.basename(baseName, ext);
      let index = 0;
      let filename = path.join(directory, baseName);
      
      while (fs.existsSync(filename)) {
        index++;
        filename = path.join(directory, `${nameWithoutExt}_${index}${ext}`);
      }
      
      return filename;
    }
    
    // Create screenshot
    const screenshotPath = getAvailableFilename('screenshot.png', screenshotsDir);
    await page.screenshot({ 
      path: screenshotPath,
      fullPage: true // Capture full page
    });
    
    console.log(`Screenshot saved: ${screenshotPath}`);
    
  } catch (error) {
    console.error('Error creating screenshot:', error.message);
    process.exit(1);
  } finally {
    // Close browser
    await browser.close();
  }
})();

