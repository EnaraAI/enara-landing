import { CheckCircle2 } from "lucide-react";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import { learningCenters } from "../data/content.js";

export default function LearningCenters() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow={learningCenters.eyebrow} heading={learningCenters.heading} />

        <div className="mt-10 overflow-x-auto rounded-card border border-black/10">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="bg-ink text-white">
                <th scope="col" className="px-6 py-4 text-sm font-bold">
                  Priority for centers
                </th>
                <th scope="col" className="px-6 py-4 text-sm font-bold">
                  How Enara helps
                </th>
              </tr>
            </thead>
            <tbody>
              {learningCenters.rows.map((row, i) => (
                <tr
                  key={row.priority}
                  className={i % 2 === 1 ? "bg-skyfield/30" : "bg-white"}
                >
                  <td className="border-t border-black/5 px-6 py-4 align-top text-sm font-semibold text-ink">
                    <span className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                      {row.priority}
                    </span>
                  </td>
                  <td className="border-t border-black/5 px-6 py-4 align-top text-sm text-slate-600">
                    {row.how}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}
