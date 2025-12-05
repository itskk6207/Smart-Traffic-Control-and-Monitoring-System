"use client"

import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

export function EmergencyModal({ isOpen, onClose, onActivate }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    const formData = new FormData(event.target)
    const direction = formData.get("direction")
    if (direction) {
      onActivate(direction)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Emergency Vehicle Priority
            </DialogTitle>
            <DialogDescription>
              Select the direction from which emergency vehicles are approaching. This will prioritize traffic flow from
              that direction and stop traffic from all other directions until the emergency is cleared.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <RadioGroup defaultValue="north" name="direction" className="grid grid-cols-2 gap-4">
              <div>
                <RadioGroupItem value="north" id="north" className="peer sr-only" />
                <Label
                  htmlFor="north"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  North
                </Label>
              </div>
              <div>
                <RadioGroupItem value="south" id="south" className="peer sr-only" />
                <Label
                  htmlFor="south"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  South
                </Label>
              </div>
              <div>
                <RadioGroupItem value="east" id="east" className="peer sr-only" />
                <Label
                  htmlFor="east"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  East
                </Label>
              </div>
              <div>
                <RadioGroupItem value="west" id="west" className="peer sr-only" />
                <Label
                  htmlFor="west"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  West
                </Label>
              </div>
            </RadioGroup>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Activate Emergency
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
