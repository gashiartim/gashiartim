# Repository naming standard

Applies to every repository under `gashiartim`.

## Rules

1. **Characters.** Lowercase `a-z`, digits `0-9` and `-` only. No dots, no underscores, no capitals.
2. **Name.** Use the product or brand name. For client work, use the client's domain without the TLD (`praxis-dobra.de` → `praxis-dobra`).
3. **One repository.** When a project has one repository, use the plain name (`kordon`, `minipad`).
4. **Several repositories.** Add one part suffix from this set:

   | Suffix | Use |
   |---|---|
   | `-site` | Public marketing or content website |
   | `-web` | Web app for end users |
   | `-admin` | Internal dashboard or back office |
   | `-api` | Backend or API |
   | `-mobile` | iOS or Android app |

5. **No tech stack, no year, no `-website`, `-frontend`, `-backend`, `-server` or `-ui`.** Put the stack in topics and the description.
6. **Rewrites.** The new repository takes the plain name. Rename the old one to `<name>-legacy` and archive it.
7. **Inactive repositories.** When there is no push for three years, archive the repository and keep its name.

## Topics

Every repository gets one category topic and its stack topics.

| Category topic | Use |
|---|---|
| `client` | Paid work for a client |
| `product` | My own product |
| `oss` | Public open-source tool |
| `learning` | Course, exercise or assignment |
| `template` | Starter or boilerplate |
| `experiment` | Prototype or generated scaffold |

Stack topics: `nextjs`, `astro`, `react`, `react-native`, `vite`, `nestjs`, `symfony`, `supabase`, `swift`, `python` and similar.

## Exceptions

- Forks keep the upstream name.
- `gashiartim` and `gashiartim.github.io` keep their names, because GitHub needs them.
- Repositories that serve GitHub Pages linked from outside, such as a store privacy policy, keep their names.

## Before a rename

1. Look for deploy links in Coolify. Coolify stores the repository name, so update it after the rename. Vercel follows the repository ID, so it needs no change.
2. Make sure that no new repository takes the old name, because then GitHub stops the redirect.
3. Update the local remote: `git remote set-url origin git@github.com:gashiartim/<new-name>.git`.
