import { useEffect, useState } from "react"
import type { Option } from "./autocomplete"
import { AutoComplete } from "./autocomplete"
import useDebouncedSearch from "@/hooks/use-debounced-search"

function SearchDropdown({
  handleValue,
  value,
  isDisabled = false,
}: {
  handleValue: (newValue: Option) => void
  value?: Option
  isDisabled?: boolean
}) {
  const [searchTerm, setSearchTerm] = useState("")
  const { options, loading: isLoading } = useDebouncedSearch(searchTerm)

  useEffect(() => {
    if (!value) {
      setSearchTerm("") // Clear input when parent clears value
    }
  }, [value])
  return (
    <div className="not-prose mt-8 flex w-full flex-col gap-4">
      <AutoComplete
        options={options}
        placeholder="Search for a song..."
        emptyMessage="Try starting with a simple query!"
        value={value}
        onValueChange={handleValue}
        onInputChange={setSearchTerm}
        disabled={isDisabled}
        isLoading={isLoading}
      />
    </div>
  )
}

export default SearchDropdown
