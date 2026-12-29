# Running Project Kandili on the laptop

- `kandili.service` serves the site on `127.0.0.1:3100`. Only this laptop can reach that address.
- `kandili-tailscale.service` is a separate Tailscale connection that publishes it. It doesn't touch the ones used by CampusOS and Solis Monitor.

## Install

```bash
cp deploy/*.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now kandili kandili-tailscale
```

Join Tailscale (this prints a link to approve), then publish:

```bash
tailscale --socket=$XDG_RUNTIME_DIR/kandili-tailscale/tailscaled.sock up --hostname=kandili
tailscale --socket=$XDG_RUNTIME_DIR/kandili-tailscale/tailscaled.sock funnel --bg 3100
```

## After changing the code or `.env.local`

```bash
npm run build && systemctl --user restart kandili
```

## Logs

```bash
journalctl --user -u kandili -n 50
```
