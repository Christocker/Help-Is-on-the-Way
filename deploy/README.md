# Running Project Kandili on the laptop

- `kandili.service` serves the site on `127.0.0.1:3100`. Only this laptop can reach that address.
- `kandili-tailscale.service` is a separate Tailscale connection that publishes it. It doesn't touch the ones used by CampusOS and Solis Monitor.
- The database, sign-in and data API run in Docker (`database/compose.yml`), also reachable only from this laptop.
- `kandili-backup.timer` saves a backup every day to `~/Kandili-Backups` and keeps a year of them.

## Install

```bash
npm run db:up
npm run build
cp deploy/*.service deploy/*.timer ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now kandili kandili-tailscale kandili-backup.timer
```

Join Tailscale (this prints a link to approve), then publish:

```bash
tailscale --socket=$XDG_RUNTIME_DIR/kandili-tailscale/tailscaled.sock up --hostname=kandili
tailscale --socket=$XDG_RUNTIME_DIR/kandili-tailscale/tailscaled.sock funnel --bg 3100
```

## After changing the code or `.env.local`

```bash
systemctl --user stop kandili && npm run build && systemctl --user start kandili
```

If you changed the Gmail settings, also run `npm run db:up`.

## Logs

```bash
journalctl --user -u kandili -n 50
```
