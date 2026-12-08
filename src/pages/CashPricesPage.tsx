import { useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { subscribeToCashPriceList } from "../lib/cashPrices";
import { formatPrice } from "../lib/format";
import type { MainLabPriceItem } from "../types";

export default function CashPricesPage() {
  const theme = useTheme();
  const isTablet = useMediaQuery(theme.breakpoints.up("sm"));
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [items, setItems] = useState<MainLabPriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);

  useEffect(() => {
    const unsubscribe = subscribeToCashPriceList((data) => {
      setItems(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const sortedItems = [...items].sort((a, b) => a.id_number - b.id_number);
  const pagedItems = sortedItems.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );
  const columnCount = isDesktop ? 4 : isTablet ? 2 : 1;
  const columnSize = Math.ceil(pagedItems.length / columnCount) || 1;
  const itemColumns = Array.from({ length: columnCount }, (_, i) =>
    pagedItems.slice(i * columnSize, i * columnSize + columnSize),
  ).filter((col) => col.length > 0);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <Typography
          variant="h5"
          sx={{ flexGrow: 1, fontWeight: 600, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
        >
          الأسعار الأساسية
        </Typography>
      </Stack>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper dir="ltr">
          <Stack
            direction="row"
            sx={{
              p: { xs: 1, sm: 2 },
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            {itemColumns.map((colItems, colIndex) => (
              <TableContainer
                key={colIndex}
                sx={{ flex: { xs: "1 1 100%", sm: 1 }, minWidth: 0 }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>اسم التحليل</TableCell>
                      <TableCell>السعر</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {colItems.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ color: "primary.main" }}>
                          {item.name}
                        </TableCell>
                        <TableCell>{formatPrice(item.price)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ))}
          </Stack>
          <TablePagination
            component="div"
            count={sortedItems.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[25, 50, 100]}
          />
        </Paper>
      )}
    </Box>
  );
}
