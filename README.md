# 🛡️ BlockSite Pro

A fully customizable Chrome extension for blocking websites with beautiful UI and complete CRUD operations.

## ✨ Features

- ✅ **Block websites** with a single click
- ✅ **Toggle sites** on/off without deleting
- ✅ **Import/Export** your blocked sites list as JSON
- ✅ **Beautiful dark UI** with smooth animations
- ✅ **Real-time notifications** for all actions
- ✅ **Domain validation** to prevent errors
- ✅ **Persistent storage** using Chrome's storage API

## 📦 Installation

### Development Mode

1. **Clone or download** this repository
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top-right corner)
4. Click **"Load unpacked"**
5. Select the `blocksite` folder
6. The extension is now installed! 🎉

### Creating Icons (Optional)

The extension works without custom icons, but you can add them:

1. Create three PNG files in the `icons/` folder:
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)

2. Use any shield/block design with purple-blue gradient theme

## 🎯 Usage

### Adding a Website to Block

1. Click the **BlockSite Pro** extension icon in Chrome
2. Enter the domain (e.g., `facebook.com`, `youtube.com`)
3. Click **Add** button
4. The site is now blocked! ✓

### Managing Blocked Sites

- **Toggle on/off**: Click the switch next to any site
- **Delete**: Click the trash icon
- **View all**: Scroll through your blocked sites list

### Import/Export

**Export your data:**
1. Click **Export** button
2. Save the JSON file to your computer

**Import data:**
1. Click **Import** button
2. Select a previously exported JSON file
3. All sites will be restored

## 📁 Project Structure

```
blocksite/
├── manifest.json       # Extension configuration
├── background.js       # Service worker for blocking logic
├── popup.html          # Extension popup UI
├── popup.css          # Beautiful dark theme styles
├── popup.js           # CRUD operations & UI logic
├── blocked.html       # Page shown when site is blocked
├── rules.json         # Declarative net request rules
└── icons/            # Extension icons (16, 48, 128px)
```

## 🔧 Technical Details

### Storage Format

Data is stored in Chrome's local storage as JSON:

```json
[
  {
    "id": "1703512345678",
    "url": "example.com",
    "enabled": true,
    "addedDate": "2025-12-25T13:27:45.000Z"
  }
]
```

### Technologies Used

- **Manifest V3** (latest Chrome extension format)
- **Chrome Storage API** for data persistence
- **Declarative Net Request API** for efficient blocking
- **Vanilla JavaScript** - no frameworks needed
- **Modern CSS** with dark theme and animations

### Permissions

- `storage` - Save blocked sites list
- `tabs` - Access tab information
- `webNavigation` - Detect navigation events
- `declarativeNetRequest` - Block websites efficiently
- `<all_urls>` - Required for blocking any website

## 🎨 Customization

### Change Theme Colors

Edit `popup.css` and modify the CSS variables:

```css
:root {
  --primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --danger: #ef4444;
  --success: #10b981;
  --bg-dark: #0f172a;
  --bg-card: #1e293b;
}
```

### Modify Blocked Page

Edit `blocked.html` to customize what users see when a site is blocked.

## 🐛 Troubleshooting

**Sites aren't being blocked?**
- Make sure the extension is enabled
- Check that the site toggle is ON (blue)
- Try removing and re-adding the site
- Refresh the browser tab

**Extension not loading?**
- Ensure all files are in the same folder
- Check Chrome Developer Mode is enabled
- Look for errors in `chrome://extensions/`

**Import not working?**
- Make sure the JSON file is valid
- Check the file was exported from this extension
- File must be an array of site objects

## 📝 CRUD Operations

| Operation | How to Use |
|-----------|------------|
| **Create** | Enter domain and click "Add" |
| **Read** | View all sites in the popup list |
| **Update** | Toggle sites on/off with switch |
| **Delete** | Click trash icon next to site |
| **Export** | Click "Export" to save JSON |
| **Import** | Click "Import" and select JSON file |

## 🚀 Future Enhancements

Possible features to add:
- Schedule blocking (time-based)
- Redirect to custom pages
- Password protection
- Statistics and usage tracking
- Categories/tags for sites
- Cloud sync across devices

## 📄 License

This project is open source and available for personal and educational use.

## 👨‍💻 Author

Created with ❤️ for productivity and focus

---

**Happy blocking! Stay focused! 🎯**
