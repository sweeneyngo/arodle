import { Card, CardContent } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface HintBlockProps {
  label: string
  value: string | number
  isRevealed: boolean
}

const HintBlock = ({ label, value, isRevealed }: HintBlockProps) => {
  return (
    <div className="flex flex-col items-center space-y-2 text-center">
      <span className="text-muted-foreground text-base font-medium">
        {label}
      </span>
      <Card className="relative h-20 w-full overflow-hidden rounded-none">
        {!isRevealed && (
          <div
            className={cn(
              "absolute inset-0 z-10 bg-zinc-800/90",
              "[background-image:linear-gradient(45deg,_#a0a0a0_25%,_transparent_25%,_transparent_50%,_#a0a0a0_50%,_#a0a0a0_75%,_transparent_75%,_transparent)] bg-[length:5px_5px]", // Diagonal lines
              "transition-opacity duration-300 ease-out",
            )}
          ></div>
        )}

        <CardContent className="flex h-full items-center justify-center p-0 font-mono font-semibold">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="cursor-default truncate p-5">{value}</p>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs break-words whitespace-pre-wrap">
                {value}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardContent>
      </Card>
    </div>
  )
}

export default HintBlock
