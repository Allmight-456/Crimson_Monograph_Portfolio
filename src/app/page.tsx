import { PortfolioShell } from "@/components/PortfolioShell";
import { getGitHubSnapshot } from "@/lib/github";
import { getShelf } from "@/lib/shelf";

export const revalidate = 3600;

export default async function HomePage() {
  const [github, shelf] = await Promise.all([
    getGitHubSnapshot(),
    getShelf(),
  ]);

  return <PortfolioShell github={github} shelf={shelf} />;
}
