# 📦 Dropsei

Dropsei is a simple browser app for peer-to-peer file transfers. It uses the [`secure-file-transfer`](https://www.npmjs.com/package/secure-file-transfer) package to prepare an encrypted transfer link and receive files in the browser.

## ✨ Features

- Send a file by selecting it or dropping it onto the page.
- Generate an encryption key automatically or provide your own.
- Copy the transfer link and key separately to share with the receiver.
- Download a file from a transfer link, with progress shown in the page.
- No Dropsei account or app-managed file storage is used.

The sender must keep the page open while the receiver downloads the file. Share the encryption key privately, separately from the transfer link. The browser may temporarily store transfer data while receiving and saves the file when the transfer completes.

## 🛠️ Run locally

### 📋 Requirements

- Node.js compatible with the installed Vite version
- pnpm

Install dependencies and start the development server:

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite. To create and preview a production build:

```sh
pnpm build
pnpm preview
```

Run the linter with:

```sh
pnpm lint
```

## 🚀 How to use

1. 📤 On the sender's device, select or drop a file into **Send files**.
2. 🔗 Copy the transfer link and send it to the receiver.
3. 🔐 Share the encryption key with the receiver through a private channel.
4. 📥 Keep the sender page open. The receiver enters the link and key under **Receive files** and selects **Download file**.

## 🧰 Technology

Dropsei is built with React, TypeScript, Vite, and Tailwind CSS. File transfer is provided by [`secure-file-transfer`](https://www.npmjs.com/package/secure-file-transfer).

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and contribution guidelines.

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
