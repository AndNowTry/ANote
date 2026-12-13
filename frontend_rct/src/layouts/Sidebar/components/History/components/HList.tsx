import {Alert, Button, Box, List, ListItemButton, ListItemText, Typography, LinearProgress} from "@mui/material"
import {FIELD_LABELS, formatDateTime} from "../scripts/diff.ts"
import {useHistoryStore} from "../scripts/historyStory.ts"
import {useTranslation} from "react-i18next"
import {ImportantStar} from "../../../../Main/components/CalendarView/components/ImportantStar.tsx"




export function HList()
{
    const {t} = useTranslation()


    const items = useHistoryStore((state) => state.items)
    const loading = useHistoryStore((state) => state.loading)
    const select = useHistoryStore((state) => state.select)

    const error = useHistoryStore((state) => state.error)
    const load = useHistoryStore((state) => state.load)

    return (
        <>
            <Box sx={{
                padding:2,
                display:"flex",
                flexDirection:"column",
                gap:2,
            }}>
                <Box sx={{height: 4}}>
                    {loading && <LinearProgress aria-label={t("Loading...")} />}
                </Box>

                {error && (
                    <Alert severity="error">
                        {t("Failed to load history")}

                        <Box>
                            <Button color="inherit" size="small" onClick={() => void load()}>
                                {t("Retry")}
                            </Button>
                        </Box>
                    </Alert>
                )}

                {items.length === 0 && !loading && (
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        {t("No changes found")}
                    </Typography>
                )}

                <List
                    dense
                    disablePadding
                    sx={{
                        maxHeight: "calc(100vh - 400px)",
                        overflowY: "auto"
                }}>
                    {items.map((item) => (
                        <ListItemButton
                            key={item.id}
                            onClick={() => select(item)}
                        >
                            <ListItemText
                                primary={<>{item.next.important && <ImportantStar />} {item.next.name || "(untitled)"}</>}
                                secondary={
                                    `${formatDateTime(item.updateTime)} | ` +
                                    item.changes.map((change) => t(FIELD_LABELS[change.field])).join(", ")
                                }
                            />
                        </ListItemButton>
                    ))}
                </List>
            </Box>
        </>
    )
}
