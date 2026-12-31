# GoDaddy DNS before cutover — burnsbaptistchurch.com

Date: 2026-12-21

As of 2026-12-21 about 5:49 PM CT, GoDaddy holds these public DNS records for `burnsbaptistchurch.com`. Snapshot taken before any DNS cutover change. These are public DNS records, not secrets.

## Nameservers

- `ns45.domaincontrol.com`
- `ns46.domaincontrol.com`

## Records

| Type | Name | Value | Priority | TTL |
| --- | --- | --- | --- | --- |
| A | @ | 160.153.0.46 | | 1 Hour |
| NS | @ | ns45.domaincontrol.com. | | 1 Hour |
| NS | @ | ns46.domaincontrol.com. | | 1 Hour |
| CNAME | bounces.cloud.em | cbounces.cloud.em.secureserver.net. | | 600 seconds |
| CNAME | bounces.cloud2.em | cbounces.cloud2.em.secureserver.net. | | 600 seconds |
| CNAME | pay | paylinks.commerce.godaddy.com. | | 1 Hour |
| CNAME | sable.cloud._domainkey | dkim.cloud.em.secureserver.net. | | 600 seconds |
| CNAME | sable.cloud2._domainkey | dkim.cloud2.em.secureserver.net. | | 600 seconds |
| CNAME | www | burnsbaptistchurch.com. | | 1 Hour |
| CNAME | _acme-challenge | burnsbaptistchurch.com.5b6e1b0351bd6062.dcv.cloudflare.com. | | 1 Hour |
| CNAME | _domainconnect | _domainconnect.gd.domaincontrol.com. | | 1 Hour |
| SOA | @ | ns45.domaincontrol.com. | | 1 Hour |
| MX | @ | smtp.secureserver.net. | 0 | 1 Hour |
| MX | @ | mailstore1.secureserver.net. | 10 | 1 Hour |
| TXT | @ | v=spf1 include:spf.em.secureserver.net ?all | | 600 seconds |
| TXT | _dmarc | v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net; | | 1 Hour |

## Not in this before-state

The GitHub verification TXT `_github-pages-challenge-codytvweber` is not part of this before-state. Do not treat it as a restore target from this snapshot.

## Restore note

To restore this before-state for web hosting:

1. Set A `@` to `160.153.0.46`.
2. Set www CNAME to `burnsbaptistchurch.com`.
3. Remove the GitHub Pages A records that were added.

Leave mail records alone (MX, SPF, DKIM, DMARC, and related bounce CNAMEs).
